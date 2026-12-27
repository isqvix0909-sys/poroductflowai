import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import { telegramBot, type TelegramUpdate } from './src/server/telegramBot';
import {
  buildContactTelegramUrl,
  createSlidingWindowRateLimiter,
  formatContactMessage,
  validateContactSubmission,
} from './src/utils/contactValidation';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Sliding window rate limiter: max 6 submissions per IP every 10 minutes
const checkContactRateLimit = createSlidingWindowRateLimiter(6, 10 * 60 * 1000);
// Rate limiter for Telegram webhook endpoint (defends against unauthorized bursts)
const checkWebhookRateLimit = createSlidingWindowRateLimiter(120, 60 * 1000);

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '::1' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (!ipv4Match) return false;
  const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
  if (a === 127 || a === 10 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  return false;
}

function getValidatedWebhookUrl(): URL | null {
  const raw = process.env.CONTACT_WEBHOOK_URL?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' || isPrivateOrLoopbackHost(parsed.hostname)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function getContactIntegrationStatus() {
  const botStatus = telegramBot.getPublicStatus();
  const webhookConfigured = Boolean(getValidatedWebhookUrl());
  const ready = botStatus.telegramConfigured || webhookConfigured;

  return {
    ready,
    telegramConfigured: botStatus.telegramConfigured,
    autoBound: botStatus.autoBound,
    pendingCount: botStatus.pendingCount,
    botUsername: botStatus.botUsername,
    botMode: botStatus.botMode,
    recipientCount: botStatus.recipientCount,
    webhookConfigured,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'productflow-ai' });
  });

  app.get('/api/contact/status', (_req: Request, res: Response) => {
    res.json(getContactIntegrationStatus());
  });

  // Telegram Bot Webhook receiver (fail-closed: verifies X-Telegram-Bot-Api-Secret-Token)
  app.post('/api/telegram/webhook', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rate = checkWebhookRateLimit(clientIp);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({ ok: false, code: 'RATE_LIMITED' });
      return;
    }

    const secretHeader = req.get('x-telegram-bot-api-secret-token');
    const verification = telegramBot.verifyWebhookSecretHeader(secretHeader);

    if (!verification.configured) {
      res.status(503).json({
        ok: false,
        code: 'WEBHOOK_SECRET_NOT_CONFIGURED',
        message: 'TELEGRAM_WEBHOOK_SECRET is not configured on the server.',
      });
      return;
    }

    if (!verification.valid) {
      res.status(401).json({
        ok: false,
        code: 'UNAUTHORIZED_WEBHOOK',
        message: 'Invalid Telegram webhook secret token.',
      });
      return;
    }

    const body = req.body as Partial<TelegramUpdate> | null;
    if (!body || typeof body !== 'object' || typeof body.update_id !== 'number') {
      res.status(400).json({ ok: false, code: 'INVALID_UPDATE' });
      return;
    }

    try {
      await telegramBot.processUpdate(body as TelegramUpdate);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ ok: false, code: 'UPDATE_PROCESSING_FAILED' });
    }
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rate = checkContactRateLimit(clientIp);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        message: `Слишком много запросов. Подождите ${rate.retryAfterSec} сек. и попробуйте снова.`,
      });
      return;
    }

    const validation = validateContactSubmission(req.body ?? {});

    if (validation.isSpamHoneypot) {
      res.status(400).json({
        ok: false,
        code: 'SPAM_REJECTED',
        message: 'Не удалось обработать заявку.',
      });
      return;
    }

    if (!validation.valid) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Проверьте выделенные поля и попробуйте снова.',
        errors: validation.errors,
      });
      return;
    }

    const sanitized = validation.sanitized;
    const formattedMessage = formatContactMessage(sanitized);
    const telegramUrl = buildContactTelegramUrl(sanitized);
    const referenceId = `PF-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    if (telegramBot.canAcceptOrQueueLeads()) {
      const delivery = await telegramBot.sendLeadNotification(referenceId, sanitized);

      if (!delivery.ok) {
        res.status(502).json({
          ok: false,
          code: 'DELIVERY_FAILED',
          message:
            'Не удалось отправить заявку прямо сейчас. Повторите попытку или напишите в @Productflowai.',
          formattedMessage,
          telegramUrl,
        });
        return;
      }

      if (delivery.queued) {
        res.json({
          ok: true,
          delivery: 'queued',
          referenceId,
          message: 'Заявка принята и будет доставлена в бот, как только владелец нажмёт /start.',
          formattedMessage,
          telegramUrl,
        });
        return;
      }

      res.json({
        ok: true,
        delivery: 'telegram',
        referenceId,
        deliveredChats: delivery.deliveredCount,
        message: 'Заявка отправлена в Telegram-бот ProductFlow.ai.',
        formattedMessage,
        telegramUrl,
      });
      return;
    }

    const webhookUrl = getValidatedWebhookUrl();
    if (webhookUrl) {
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        const secret = process.env.CONTACT_WEBHOOK_SECRET?.trim();
        if (secret) {
          headers['X-Webhook-Secret'] = secret;
        }

        const hookRes = await fetch(webhookUrl.toString(), {
          method: 'POST',
          headers,
          body: JSON.stringify({
            referenceId,
            submittedAt: new Date().toISOString(),
            ...sanitized,
            formattedMessage,
          }),
          signal: AbortSignal.timeout(8000),
        });

        if (!hookRes.ok) {
          res.status(502).json({
            ok: false,
            code: 'DELIVERY_FAILED',
            message:
              'Не удалось отправить заявку прямо сейчас. Повторите попытку или напишите в @Productflowai.',
            formattedMessage,
            telegramUrl,
          });
          return;
        }

        res.json({
          ok: true,
          delivery: 'webhook',
          referenceId,
          message: 'Заявка отправлена в ProductFlow.ai.',
          formattedMessage,
          telegramUrl,
        });
        return;
      } catch {
        res.status(502).json({
          ok: false,
          code: 'DELIVERY_FAILED',
          message:
            'Не удалось отправить заявку прямо сейчас. Напишите напрямую в @Productflowai.',
          formattedMessage,
          telegramUrl,
        });
        return;
      }
    }

    // Honest fallback when neither bot token nor webhook is configured
    res.status(200).json({
      ok: false,
      code: 'INTEGRATION_NOT_CONFIGURED',
      message: 'Вы можете отправить готовую заявку напрямую в @Productflowai.',
      formattedMessage,
      telegramUrl,
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ ok: false, message: 'API route not found.' });
        return;
      }
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(500).send('Production build not found. Run npm run build first.');
      }
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`ProductFlow.ai server listening on http://0.0.0.0:${PORT}`);
    void telegramBot.start();
  });

  const shutdown = () => {
    telegramBot.stop();
    server.close(() => process.exit(0));
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
