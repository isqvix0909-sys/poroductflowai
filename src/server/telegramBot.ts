import crypto from 'node:crypto';
import type { ContactSubmissionInput } from '../utils/contactValidation';
import {
  applyLeadCallbackTransition,
  buildSampleLeadRecord,
  createLeadRecordFromSubmission,
  formatLeadNotificationHtml,
  handleBotCommand,
  parseBotCommand,
  parseLeadCallbackData,
  parseMessageThreadId,
  parseRecipientChatIds,
  type BotStatsSnapshot,
  type TelegramInlineKeyboardMarkup,
  type TrackedLeadRecord,
} from '../utils/telegramBotEngine';

export interface TelegramUpdate {
  update_id: number;
  message?: {
    message_id: number;
    message_thread_id?: number;
    text?: string;
    chat: {
      id: number | string;
      type?: string;
      title?: string;
    };
    from?: {
      id: number;
      username?: string;
      first_name?: string;
    };
  };
  callback_query?: {
    id: string;
    data?: string;
    from: {
      id: number;
      username?: string;
      first_name?: string;
    };
    message?: {
      message_id: number;
      chat: {
        id: number | string;
      };
    };
  };
}

interface TelegramApiResult<T = unknown> {
  ok: boolean;
  result?: T;
  description?: string;
  error_code?: number;
  parameters?: {
    retry_after?: number;
  };
}

interface SentMessageRef {
  chatId: string;
  messageId: number;
}

const MAX_TRACKED_LEADS = 200;
const MAX_PENDING_LEADS = 50;

function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function resolveActorLabel(from?: { username?: string; first_name?: string }): string {
  if (!from) return 'Команда';
  if (from.username) return `@${from.username}`;
  if (from.first_name) return from.first_name;
  return 'Команда';
}

export class ProductFlowTelegramBot {
  private readonly startedAt = new Date().toISOString();
  private totalDelivered = 0;
  private botUsername: string | null = null;
  private mode: 'polling' | 'webhook' | 'send-only' = 'send-only';
  private pollingActive = false;
  private pollAbort: AbortController | null = null;
  private updateOffset = 0;
  private autoClaimedChatId: string | null = null;
  private autoClaimedThreadId: number | undefined = undefined;
  private readonly leads = new Map<string, TrackedLeadRecord>();
  private readonly pendingQueue: TrackedLeadRecord[] = [];
  private readonly sentMessagesByLead = new Map<string, SentMessageRef[]>();

  private getToken(): string {
    return process.env.TELEGRAM_BOT_TOKEN?.trim() ?? '';
  }

  private getEnvRecipientChatIds(): string[] {
    return parseRecipientChatIds(process.env.TELEGRAM_CHAT_ID);
  }

  public getRecipientChatIds(): string[] {
    const envIds = this.getEnvRecipientChatIds();
    if (envIds.length > 0) return envIds;
    return this.autoClaimedChatId ? [this.autoClaimedChatId] : [];
  }

  private getThreadId(): number | undefined {
    const envThread = parseMessageThreadId(process.env.TELEGRAM_THREAD_ID);
    if (envThread !== undefined) return envThread;
    return this.autoClaimedThreadId;
  }

  private getWebhookSecret(): string {
    return process.env.TELEGRAM_WEBHOOK_SECRET?.trim() ?? '';
  }

  public isTokenConfigured(): boolean {
    return this.getToken().length > 0;
  }

  public isDeliveryConfigured(): boolean {
    return this.isTokenConfigured() && this.getRecipientChatIds().length > 0;
  }

  public canAcceptOrQueueLeads(): boolean {
    return this.isTokenConfigured();
  }

  public getPublicStatus() {
    const recipients = this.getRecipientChatIds();
    return {
      telegramConfigured: this.isDeliveryConfigured(),
      tokenPresent: this.isTokenConfigured(),
      recipientCount: recipients.length,
      pendingCount: this.pendingQueue.length,
      autoBound: this.getEnvRecipientChatIds().length === 0 && Boolean(this.autoClaimedChatId),
      botUsername: this.botUsername,
      botMode: this.mode,
      totalDelivered: this.totalDelivered,
    };
  }

  public verifyWebhookSecretHeader(headerValue: string | undefined): {
    configured: boolean;
    valid: boolean;
  } {
    const secret = this.getWebhookSecret();
    if (!secret) {
      return { configured: false, valid: false };
    }
    if (!headerValue) {
      return { configured: true, valid: false };
    }
    return {
      configured: true,
      valid: timingSafeCompare(headerValue.trim(), secret),
    };
  }

  private async callTelegramApi<T = unknown>(
    method: string,
    payload?: Record<string, unknown>,
    options?: { timeoutMs?: number; retries?: number; signal?: AbortSignal },
  ): Promise<TelegramApiResult<T>> {
    const token = this.getToken();
    if (!token) {
      return { ok: false, description: 'TELEGRAM_BOT_TOKEN is not configured' };
    }

    const url = `https://api.telegram.org/bot${encodeURIComponent(token)}/${method}`;
    const timeoutMs = options?.timeoutMs ?? 8000;
    const maxRetries = options?.retries ?? 1;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const onExternalAbort = () => controller.abort();
      options?.signal?.addEventListener('abort', onExternalAbort, { once: true });

      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload ?? {}),
          signal: controller.signal,
        });

        const data = (await res.json().catch(() => ({}))) as TelegramApiResult<T>;
        if (res.ok && data.ok) {
          return data;
        }

        const retryable = res.status === 429 || res.status >= 500;
        if (!retryable || attempt === maxRetries) {
          return {
            ok: false,
            error_code: data.error_code ?? res.status,
            description: data.description ?? `HTTP ${res.status}`,
          };
        }

        const retryAfterSec = data.parameters?.retry_after;
        const delayMs = retryAfterSec
          ? Math.min(retryAfterSec * 1000, 5000)
          : 450 * (attempt + 1);
        await new Promise((r) => setTimeout(r, delayMs));
      } catch (err) {
        if (options?.signal?.aborted) {
          return { ok: false, description: 'Aborted' };
        }
        if (attempt === maxRetries) {
          const msg = err instanceof Error ? err.message : 'Network error';
          // Ensure token is never leaked in any error string
          return { ok: false, description: msg.split(token).join('[REDACTED]') };
        }
        await new Promise((r) => setTimeout(r, 450 * (attempt + 1)));
      } finally {
        clearTimeout(timer);
        options?.signal?.removeEventListener('abort', onExternalAbort);
      }
    }

    return { ok: false, description: 'Unknown Telegram API error' };
  }

  private rememberLead(record: TrackedLeadRecord): void {
    if (this.leads.size >= MAX_TRACKED_LEADS && !this.leads.has(record.referenceId)) {
      const oldestKey = this.leads.keys().next().value;
      if (oldestKey) {
        this.leads.delete(oldestKey);
        this.sentMessagesByLead.delete(oldestKey);
      }
    }
    this.leads.set(record.referenceId, record);
  }

  private getStatsSnapshot(): BotStatsSnapshot {
    const recentLeads = Array.from(this.leads.values()).reverse().slice(0, 10);
    return {
      startedAt: this.startedAt,
      totalDelivered: this.totalDelivered,
      recentLeads,
      recipientCount: this.getRecipientChatIds().length,
      mode: this.mode,
    };
  }

  public async sendHtmlMessage(
    chatId: string | number,
    text: string,
    opts?: {
      replyMarkup?: TelegramInlineKeyboardMarkup;
      threadId?: number;
      retries?: number;
    },
  ): Promise<{ ok: boolean; messageId?: number; description?: string }> {
    const body: Record<string, unknown> = {
      chat_id: String(chatId),
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    };
    if (opts?.replyMarkup) {
      body.reply_markup = opts.replyMarkup;
    }
    if (opts?.threadId) {
      body.message_thread_id = opts.threadId;
    }

    const res = await this.callTelegramApi<{ message_id: number }>('sendMessage', body, {
      retries: opts?.retries ?? 2,
    });

    if (res.ok && res.result) {
      return { ok: true, messageId: res.result.message_id };
    }
    return { ok: false, description: res.description };
  }

  private async dispatchLeadRecord(record: TrackedLeadRecord): Promise<{
    ok: boolean;
    deliveredCount: number;
    recipientCount: number;
    error?: string;
  }> {
    const recipients = this.getRecipientChatIds();
    const formatted = formatLeadNotificationHtml(record);
    const threadId = this.getThreadId();

    const deliveries = await Promise.all(
      recipients.map(async (chatId) => {
        const res = await this.sendHtmlMessage(chatId, formatted.text, {
          replyMarkup: formatted.replyMarkup,
          threadId,
          retries: 2,
        });
        return { chatId, ...res };
      }),
    );

    const sentRefs: SentMessageRef[] = [];
    for (const item of deliveries) {
      if (item.ok && item.messageId) {
        sentRefs.push({ chatId: item.chatId, messageId: item.messageId });
      }
    }

    if (sentRefs.length > 0) {
      this.sentMessagesByLead.set(record.referenceId, sentRefs);
      this.totalDelivered += 1;
      return {
        ok: true,
        deliveredCount: sentRefs.length,
        recipientCount: recipients.length,
      };
    }

    const firstErr = deliveries.find((d) => !d.ok)?.description;
    return {
      ok: false,
      deliveredCount: 0,
      recipientCount: recipients.length,
      error: firstErr ?? 'Failed to deliver notification to Telegram',
    };
  }

  private async flushPendingQueue(): Promise<void> {
    if (!this.isDeliveryConfigured() || this.pendingQueue.length === 0) return;
    const batch = this.pendingQueue.splice(0, this.pendingQueue.length);
    for (const record of batch) {
      const result = await this.dispatchLeadRecord(record);
      if (!result.ok) {
        this.pendingQueue.push(record);
      }
    }
  }

  /**
   * Sends a formatted lead notification card immediately if a recipient chat is connected,
   * or queues it safely for instant delivery as soon as the owner sends /start to the bot.
   */
  public async sendLeadNotification(
    referenceId: string,
    sanitized: ContactSubmissionInput,
    submittedAt = new Date().toISOString(),
  ): Promise<{
    ok: boolean;
    queued?: boolean;
    deliveredCount: number;
    recipientCount: number;
    error?: string;
  }> {
    if (!this.isTokenConfigured()) {
      return {
        ok: false,
        deliveredCount: 0,
        recipientCount: 0,
        error: 'Telegram bot token is not configured',
      };
    }

    const record = createLeadRecordFromSubmission(referenceId, sanitized, submittedAt);
    this.rememberLead(record);

    if (this.getRecipientChatIds().length === 0) {
      if (this.pendingQueue.length >= MAX_PENDING_LEADS) {
        this.pendingQueue.shift();
      }
      this.pendingQueue.push(record);
      return {
        ok: true,
        queued: true,
        deliveredCount: 0,
        recipientCount: 0,
      };
    }

    return this.dispatchLeadRecord(record);
  }

  /**
   * Processes a single Telegram update (from either webhook or long-polling).
   */
  public async processUpdate(update: TelegramUpdate): Promise<void> {
    if (update.message?.text) {
      const parsed = parseBotCommand(update.message.text);
      if (!parsed) return;

      const chatId = String(update.message.chat.id);
      const threadId = update.message.message_thread_id;
      const hasEnvRecipients = this.getEnvRecipientChatIds().length > 0;
      let justAutoClaimed = false;

      // One-time zero-friction binding: when TELEGRAM_CHAT_ID is unset, the first /start claims the bot
      if (parsed.command === 'start' && !hasEnvRecipients && !this.autoClaimedChatId) {
        this.autoClaimedChatId = chatId;
        this.autoClaimedThreadId = threadId;
        justAutoClaimed = true;
      }

      const response = handleBotCommand(parsed, {
        chatId,
        threadId,
        allowedChatIds: this.getRecipientChatIds(),
        stats: this.getStatsSnapshot(),
        justAutoClaimed,
        hasEnvRecipients,
      });

      if (response.unlinkAutoClaim && !hasEnvRecipients) {
        this.autoClaimedChatId = null;
        this.autoClaimedThreadId = undefined;
      }

      await this.sendHtmlMessage(chatId, response.text, { threadId, retries: 1 });

      if (justAutoClaimed && this.pendingQueue.length > 0) {
        await this.flushPendingQueue();
      }

      if (response.sendSampleLead) {
        const sample = buildSampleLeadRecord();
        this.rememberLead(sample);
        const formatted = formatLeadNotificationHtml(sample);
        const sent = await this.sendHtmlMessage(chatId, formatted.text, {
          replyMarkup: formatted.replyMarkup,
          threadId,
          retries: 1,
        });
        if (sent.ok && sent.messageId) {
          this.sentMessagesByLead.set(sample.referenceId, [
            { chatId, messageId: sent.messageId },
          ]);
        }
      }
      return;
    }

    if (update.callback_query) {
      const cq = update.callback_query;
      const chatId = cq.message ? String(cq.message.chat.id) : '';
      const parsedCb = parseLeadCallbackData(cq.data);
      const existingLead = parsedCb ? this.leads.get(parsedCb.referenceId) : undefined;

      const transition = applyLeadCallbackTransition({
        data: cq.data,
        chatId,
        allowedChatIds: this.getRecipientChatIds(),
        actorName: resolveActorLabel(cq.from),
        lead: existingLead,
      });

      await this.callTelegramApi('answerCallbackQuery', {
        callback_query_id: cq.id,
        text: transition.alertText,
        show_alert: !transition.ok,
      });

      if (transition.ok && transition.updatedLead) {
        this.rememberLead(transition.updatedLead);
        const updated = formatLeadNotificationHtml(transition.updatedLead);
        const targets = this.sentMessagesByLead.get(transition.updatedLead.referenceId) ?? (
          cq.message
            ? [{ chatId, messageId: cq.message.message_id }]
            : []
        );

        await Promise.all(
          targets.map((ref) =>
            this.callTelegramApi('editMessageText', {
              chat_id: ref.chatId,
              message_id: ref.messageId,
              text: updated.text,
              parse_mode: updated.parseMode,
              disable_web_page_preview: true,
              reply_markup: updated.replyMarkup,
            }),
          ),
        );
      }
    }
  }

  /**
   * Boots the bot command menu and starts either webhook registration or background long-polling.
   */
  public async start(): Promise<void> {
    if (!this.isTokenConfigured()) {
      this.mode = 'send-only';
      return;
    }

    const me = await this.callTelegramApi<{ username?: string }>('getMe', undefined, {
      retries: 0,
      timeoutMs: 6000,
    });
    if (!me.ok) {
      console.warn('[ProductFlow Telegram Bot] Could not verify bot token with Telegram API.');
      return;
    }

    this.botUsername = me.result?.username ?? null;

    await this.callTelegramApi('setMyCommands', {
      commands: [
        { command: 'start', description: 'Подключить чат и проверять связь' },
        { command: 'test', description: 'Прислать тестовую заявку' },
        { command: 'status', description: 'Последние заявки' },
        { command: 'chatid', description: 'Показать ID этого чата' },
        { command: 'unlink', description: 'Отвязать этот чат' },
      ],
    });

    const requestedMode = (process.env.TELEGRAM_BOT_MODE?.trim().toLowerCase() ?? 'auto');
    const appUrl = process.env.APP_URL?.trim() ?? '';
    const webhookSecret = this.getWebhookSecret();

    if (
      requestedMode === 'webhook' &&
      appUrl.startsWith('https://') &&
      webhookSecret.length >= 8
    ) {
      const webhookEndpoint = `${appUrl.replace(/\/+$/, '')}/api/telegram/webhook`;
      const setRes = await this.callTelegramApi('setWebhook', {
        url: webhookEndpoint,
        secret_token: webhookSecret,
        allowed_updates: ['message', 'callback_query'],
      });
      if (setRes.ok) {
        this.mode = 'webhook';
        console.log(
          `[ProductFlow Telegram Bot] @${this.botUsername ?? 'bot'} running in webhook mode.`,
        );
        return;
      }
    }

    if (requestedMode === 'send-only') {
      this.mode = 'send-only';
      console.log(
        `[ProductFlow Telegram Bot] @${this.botUsername ?? 'bot'} running in send-only mode.`,
      );
      return;
    }

    // Default: remove any stale webhook and start clean long-polling loop so commands & buttons work immediately
    await this.callTelegramApi('deleteWebhook', { drop_pending_updates: false });
    this.mode = 'polling';
    this.pollingActive = true;
    this.pollAbort = new AbortController();
    console.log(
      `[ProductFlow Telegram Bot] @${this.botUsername ?? 'bot'} listening via long-polling.`,
    );
    void this.runPollingLoop();
  }

  private async runPollingLoop(): Promise<void> {
    while (this.pollingActive && !this.pollAbort?.signal.aborted) {
      const res = await this.callTelegramApi<TelegramUpdate[]>(
        'getUpdates',
        {
          offset: this.updateOffset,
          timeout: 25,
          allowed_updates: ['message', 'callback_query'],
        },
        {
          timeoutMs: 32000,
          retries: 0,
          signal: this.pollAbort?.signal,
        },
      );

      if (!this.pollingActive || this.pollAbort?.signal.aborted) {
        break;
      }

      if (res.ok && Array.isArray(res.result)) {
        for (const update of res.result) {
          this.updateOffset = Math.max(this.updateOffset, update.update_id + 1);
          try {
            await this.processUpdate(update);
          } catch (err) {
            console.error(
              '[ProductFlow Telegram Bot] Error handling update:',
              err instanceof Error ? err.message : 'unknown error',
            );
          }
        }
      } else {
        // Back off briefly if network or 409 conflict occurs
        await new Promise((r) => setTimeout(r, 3000));
      }
    }
  }

  public stop(): void {
    this.pollingActive = false;
    this.pollAbort?.abort();
    this.pollAbort = null;
  }
}

export const telegramBot = new ProductFlowTelegramBot();
