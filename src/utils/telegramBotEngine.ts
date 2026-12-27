import { BRIEF_SERVICE_OPTIONS, type ServiceId } from '../data/content';
import type { ContactSubmissionInput } from './contactValidation';

export type LeadStatus = 'new' | 'claimed' | 'done';

export interface TrackedLeadRecord {
  referenceId: string;
  name: string;
  company?: string;
  contact: string;
  serviceCategory: ServiceId;
  callSlot?: string;
  description: string;
  submittedAt: string;
  status: LeadStatus;
  assignee?: string;
}

export interface TelegramInlineButton {
  text: string;
  url?: string;
  callback_data?: string;
}

export interface TelegramInlineKeyboardMarkup {
  inline_keyboard: TelegramInlineButton[][];
}

export interface TelegramFormattedNotification {
  text: string;
  parseMode: 'HTML';
  replyMarkup: TelegramInlineKeyboardMarkup;
}

export interface BotStatsSnapshot {
  startedAt: string;
  totalDelivered: number;
  recentLeads: TrackedLeadRecord[];
  recipientCount: number;
  mode: 'polling' | 'webhook' | 'send-only';
}

const SERVICE_LABEL_MAP = Object.fromEntries(
  BRIEF_SERVICE_OPTIONS.map((opt) => [opt.id, opt.label]),
) as Record<ServiceId, string>;

const SAFE_TG_USERNAME_RE = /^[a-zA-Z0-9_]{4,32}$/;
const TG_LINK_RE = /^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/([a-zA-Z0-9_]{4,32})\/?$/i;
const VALID_CHAT_ID_RE = /^-?\d{5,20}$/;

/**
 * Escapes untrusted text for Telegram Bot API HTML parse_mode.
 */
export function escapeTelegramHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Extracts a validated Telegram username if the client provided @handle or t.me/handle.
 * Returns null for emails, phone numbers, or any untrusted URL.
 */
export function extractTelegramUsername(contact: string): string | null {
  const trimmed = contact.trim();
  if (trimmed.startsWith('@')) {
    const candidate = trimmed.slice(1);
    return SAFE_TG_USERNAME_RE.test(candidate) ? candidate : null;
  }
  const linkMatch = TG_LINK_RE.exec(trimmed);
  if (linkMatch && SAFE_TG_USERNAME_RE.test(linkMatch[1])) {
    return linkMatch[1];
  }
  return null;
}

/**
 * Parses comma- or whitespace-separated Telegram numeric chat IDs.
 */
export function parseRecipientChatIds(raw: string | undefined): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(/[\s,;]+/)) {
    const id = part.trim();
    if (VALID_CHAT_ID_RE.test(id) && !seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }
  return result;
}

/**
 * Parses an optional Telegram forum supergroup topic thread ID.
 */
export function parseMessageThreadId(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!/^\d{1,12}$/.test(trimmed)) return undefined;
  const num = Number(trimmed);
  return Number.isSafeInteger(num) && num > 0 ? num : undefined;
}

export function isAuthorizedChat(chatId: string | number, allowedChatIds: string[]): boolean {
  const normalized = String(chatId).trim();
  return VALID_CHAT_ID_RE.test(normalized) && allowedChatIds.includes(normalized);
}

function formatMoscowTimestamp(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      timeZone: 'Europe/Moscow',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  }
}

export function buildLeadInlineKeyboard(
  referenceId: string,
  contact: string,
  status: LeadStatus,
): TelegramInlineKeyboardMarkup {
  const rows: TelegramInlineButton[][] = [];

  if (status === 'new') {
    rows.push([
      { text: 'Взять в работу', callback_data: `lead:claim:${referenceId}` },
      { text: 'Закрыть', callback_data: `lead:done:${referenceId}` },
    ]);
  } else if (status === 'claimed') {
    rows.push([{ text: 'Отметить обработанной', callback_data: `lead:done:${referenceId}` }]);
  }

  const tgUsername = extractTelegramUsername(contact);
  if (tgUsername) {
    rows.push([{ text: `Написать @${tgUsername}`, url: `https://t.me/${tgUsername}` }]);
  }

  return { inline_keyboard: rows };
}

function formatStatusBadge(status: LeadStatus, assignee?: string): string {
  const who = assignee ? ` (${escapeTelegramHtml(assignee)})` : '';
  if (status === 'claimed') return `В работе${who}`;
  if (status === 'done') return `Обработана${who}`;
  return 'Новая заявка';
}

/**
 * Formats a structured, HTML-safe Telegram notification card for a website lead.
 */
export function formatLeadNotificationHtml(
  lead: TrackedLeadRecord,
): TelegramFormattedNotification {
  const serviceLabel = SERVICE_LABEL_MAP[lead.serviceCategory] ?? lead.serviceCategory;
  const tgUsername = extractTelegramUsername(lead.contact);
  const contactDisplay = tgUsername
    ? `@${escapeTelegramHtml(tgUsername)}`
    : `<code>${escapeTelegramHtml(lead.contact)}</code>`;

  const lines: string[] = [
    `<b>ProductFlow.ai · Новое уведомление</b>`,
    `ID: <code>${escapeTelegramHtml(lead.referenceId)}</code> · ${escapeTelegramHtml(formatMoscowTimestamp(lead.submittedAt))} МСК`,
    `Статус: <b>${formatStatusBadge(lead.status, lead.assignee)}</b>`,
    '',
    `<b>Клиент:</b> ${escapeTelegramHtml(lead.name)}`,
  ];

  if (lead.company) {
    lines.push(`<b>Компания:</b> ${escapeTelegramHtml(lead.company)}`);
  }

  lines.push(`<b>Контакт:</b> ${contactDisplay}`);
  lines.push(`<b>Направление:</b> ${escapeTelegramHtml(serviceLabel)}`);

  if (lead.callSlot) {
    lines.push(`<b>Слот на созвон:</b> <code>${escapeTelegramHtml(lead.callSlot)}</code>`);
  }

  const trimmedDescription = lead.description.slice(0, 1600);
  lines.push('');
  lines.push('<b>Описание задачи:</b>');
  lines.push(`<pre>${escapeTelegramHtml(trimmedDescription)}</pre>`);

  return {
    text: lines.join('\n'),
    parseMode: 'HTML',
    replyMarkup: buildLeadInlineKeyboard(lead.referenceId, lead.contact, lead.status),
  };
}

export function buildSampleLeadRecord(nowIso = new Date().toISOString()): TrackedLeadRecord {
  return {
    referenceId: 'PF-TEST01',
    name: 'Дмитрий (Тестовая заявка)',
    company: 'ProductFlow Demo',
    contact: '@Productflowai',
    serviceCategory: 'ai-solutions',
    callSlot: 'Завтра · 16:30 МСК',
    description:
      'Проверка работы Telegram-бота уведомлений ProductFlow.ai. Если вы видите это сообщение и кнопки ниже — доставка настроена корректно.',
    submittedAt: nowIso,
    status: 'new',
  };
}

export function createLeadRecordFromSubmission(
  referenceId: string,
  sanitized: ContactSubmissionInput,
  submittedAt = new Date().toISOString(),
): TrackedLeadRecord {
  return {
    referenceId,
    name: sanitized.name,
    company: sanitized.company || undefined,
    contact: sanitized.contact,
    serviceCategory: sanitized.serviceCategory,
    callSlot: sanitized.callSlot || undefined,
    description: sanitized.description,
    submittedAt,
    status: 'new',
  };
}

export interface ParsedCommand {
  command: 'start' | 'chatid' | 'status' | 'test' | 'unlink' | 'help' | 'unknown';
  args: string;
}

export function parseBotCommand(text: string | undefined): ParsedCommand | null {
  if (!text) return null;
  const trimmed = text.trim();
  if (!trimmed.startsWith('/')) return null;
  const match = /^\/([a-zA-Z0-9_]+)(?:@[a-zA-Z0-9_]+)?(?:\s+([\s\S]*))?$/.exec(trimmed);
  if (!match) return null;
  const rawCmd = match[1].toLowerCase();
  const args = (match[2] ?? '').trim();

  if (
    rawCmd === 'start' ||
    rawCmd === 'chatid' ||
    rawCmd === 'status' ||
    rawCmd === 'test' ||
    rawCmd === 'unlink' ||
    rawCmd === 'help'
  ) {
    return { command: rawCmd, args };
  }
  return { command: 'unknown', args };
}

export interface BotCommandResponse {
  text: string;
  parseMode: 'HTML';
  sendSampleLead?: boolean;
  unlinkAutoClaim?: boolean;
}

export function handleBotCommand(
  parsed: ParsedCommand,
  ctx: {
    chatId: string;
    threadId?: number;
    allowedChatIds: string[];
    stats: BotStatsSnapshot;
    justAutoClaimed?: boolean;
    hasEnvRecipients?: boolean;
  },
): BotCommandResponse {
  const authorized = isAuthorizedChat(ctx.chatId, ctx.allowedChatIds);
  const chatIdSafe = escapeTelegramHtml(ctx.chatId);
  const threadHint = ctx.threadId ? `\nID темы: <code>${ctx.threadId}</code>` : '';

  switch (parsed.command) {
    case 'start': {
      if (ctx.justAutoClaimed) {
        return {
          parseMode: 'HTML',
          text: [
            '<b>Готово! Чат подключён к ProductFlow.ai</b>',
            '',
            'Все новые заявки с сайта будут приходить прямо сюда.',
            '',
            '/test — прислать тестовую заявку',
            '/status — последние заявки',
            '/unlink — отвязать этот чат',
            '/chatid — показать Chat ID (если захотите закрепить позже)',
          ].join('\n'),
        };
      }

      if (authorized) {
        return {
          parseMode: 'HTML',
          text: [
            '<b>ProductFlow.ai · Уведомления активны</b>',
            '',
            'Этот чат подключён — все заявки с сайта приходят сюда.',
            '',
            '/test — тестовая заявка',
            '/status — последние заявки',
            '/chatid — ID чата',
          ].join('\n'),
        };
      }

      return {
        parseMode: 'HTML',
        text: [
          '<b>ProductFlow.ai · Бот уведомлений</b>',
          '',
          'Бот уже подключён к другому чату владельца.',
          `Ваш Chat ID: <code>${chatIdSafe}</code>${threadHint}`,
        ].join('\n'),
      };
    }

    case 'chatid': {
      return {
        parseMode: 'HTML',
        text: [
          `<b>Chat ID:</b> <code>${chatIdSafe}</code>${threadHint}`,
          `<b>Статус:</b> ${authorized ? 'подключён' : 'не подключён'}`,
        ].join('\n'),
      };
    }

    case 'status': {
      if (!authorized) {
        return {
          parseMode: 'HTML',
          text: `Этот бот привязан к чату владельца.\nВаш Chat ID: <code>${chatIdSafe}</code>`,
        };
      }
      const recentLines =
        ctx.stats.recentLeads.length > 0
          ? ctx.stats.recentLeads
              .slice(0, 5)
              .map(
                (l) =>
                  `• <code>${escapeTelegramHtml(l.referenceId)}</code> — ${escapeTelegramHtml(l.name)} (${formatStatusBadge(l.status, l.assignee)})`,
              )
          : ['• Новых заявок пока не было'];

      return {
        parseMode: 'HTML',
        text: [
          '<b>Статус бота ProductFlow.ai</b>',
          '',
          `Получателей: <b>${ctx.stats.recipientCount}</b>`,
          `Доставлено заявок: <b>${ctx.stats.totalDelivered}</b>`,
          '',
          '<b>Последние заявки:</b>',
          ...recentLines,
        ].join('\n'),
      };
    }

    case 'test': {
      if (!authorized) {
        return {
          parseMode: 'HTML',
          text: `Команда /test доступна только владельцу бота.\nВаш Chat ID: <code>${chatIdSafe}</code>`,
        };
      }
      return {
        parseMode: 'HTML',
        text: 'Отправляю тестовую заявку…',
        sendSampleLead: true,
      };
    }

    case 'unlink': {
      if (!authorized) {
        return {
          parseMode: 'HTML',
          text: 'Нет прав для отвязки чата.',
        };
      }
      if (ctx.hasEnvRecipients) {
        return {
          parseMode: 'HTML',
          text: 'Этот чат закреплён в настройках сервера — отвязать можно только там.',
        };
      }
      return {
        parseMode: 'HTML',
        text: 'Чат отвязан. Отправьте /start из нужного чата или группы, чтобы перенаправить заявки туда.',
        unlinkAutoClaim: true,
      };
    }

    case 'help':
    default: {
      return {
        parseMode: 'HTML',
        text: [
          '<b>Команды бота ProductFlow.ai</b>',
          '/start — подключить чат и проверить связь',
          '/test — прислать тестовую заявку с кнопками',
          '/status — последние заявки',
          '/chatid — показать ID чата',
          '/unlink — отвязать текущий чат',
        ].join('\n'),
      };
    }
  }
}

export interface CallbackTransitionResult {
  ok: boolean;
  alertText: string;
  updatedLead?: TrackedLeadRecord;
}

const CALLBACK_RE = /^lead:(claim|done):(PF-[A-Z0-9]{4,16})$/;

export function parseLeadCallbackData(
  data: string | undefined,
): { action: 'claim' | 'done'; referenceId: string } | null {
  if (!data) return null;
  const match = CALLBACK_RE.exec(data.trim());
  if (!match) return null;
  return {
    action: match[1] as 'claim' | 'done',
    referenceId: match[2],
  };
}

export function applyLeadCallbackTransition(params: {
  data: string | undefined;
  chatId: string;
  allowedChatIds: string[];
  actorName: string;
  lead?: TrackedLeadRecord;
}): CallbackTransitionResult {
  if (!isAuthorizedChat(params.chatId, params.allowedChatIds)) {
    return { ok: false, alertText: 'Нет прав для изменения статуса заявки.' };
  }

  const parsed = parseLeadCallbackData(params.data);
  if (!parsed) {
    return { ok: false, alertText: 'Неизвестное действие.' };
  }

  if (!params.lead) {
    return {
      ok: false,
      alertText: `Заявка ${parsed.referenceId} не найдена в текущей сессии сервера.`,
    };
  }

  const cleanActor = params.actorName.trim().slice(0, 64) || 'Команда';
  const nextStatus: LeadStatus = parsed.action === 'claim' ? 'claimed' : 'done';
  const updatedLead: TrackedLeadRecord = {
    ...params.lead,
    status: nextStatus,
    assignee: cleanActor,
  };

  return {
    ok: true,
    alertText:
      nextStatus === 'claimed'
        ? `Заявка ${parsed.referenceId} взята в работу (${cleanActor})`
        : `Заявка ${parsed.referenceId} отмечена как обработанная`,
    updatedLead,
  };
}
