import { BRIEF_SERVICE_OPTIONS, TELEGRAM_BASE_URL, type ServiceId } from '../data/content';

export interface ContactSubmissionInput {
  name: string;
  company: string;
  contact: string;
  serviceCategory: ServiceId;
  description: string;
  callSlot?: string;
  website?: string; // Honeypot field — must stay empty
}

export interface ContactValidationErrors {
  name?: string;
  company?: string;
  contact?: string;
  serviceCategory?: string;
  description?: string;
}

const VALID_SERVICE_IDS = new Set<string>(BRIEF_SERVICE_OPTIONS.map((opt) => opt.id));
const SERVICE_LABEL_MAP = Object.fromEntries(
  BRIEF_SERVICE_OPTIONS.map((opt) => [opt.id, opt.label]),
) as Record<ServiceId, string>;

const CONTACT_PATTERNS = [
  /^@[a-zA-Z0-9_]{4,32}$/,
  /^(https?:\/\/)?(t\.me|telegram\.me)\/[a-zA-Z0-9_]{4,32}\/?$/i,
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  /^\+?[\d\s\-()]{10,18}$/,
];

export function isValidContactChannel(raw: string): boolean {
  const value = raw.trim();
  return value.length > 0 && value.length <= 160 && CONTACT_PATTERNS.some((p) => p.test(value));
}

export function sanitizeField(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

export function validateContactSubmission(raw: Partial<ContactSubmissionInput>): {
  valid: boolean;
  isSpamHoneypot: boolean;
  errors: ContactValidationErrors;
  sanitized: ContactSubmissionInput;
} {
  const website = sanitizeField(raw.website ?? '', 200);
  const name = sanitizeField(raw.name ?? '', 120);
  const company = sanitizeField(raw.company ?? '', 140);
  const contact = sanitizeField(raw.contact ?? '', 160);
  const description = sanitizeField(raw.description ?? '', 2400);
  const callSlot = sanitizeField(raw.callSlot ?? '', 120);
  const serviceRaw = typeof raw.serviceCategory === 'string' ? raw.serviceCategory.trim() : '';
  const serviceCategory = (
    VALID_SERVICE_IDS.has(serviceRaw) ? serviceRaw : 'telegram'
  ) as ServiceId;

  const errors: ContactValidationErrors = {};

  if (name.length < 2) {
    errors.name = 'Пожалуйста, укажите ваше имя (минимум 2 символа).';
  }
  if (!isValidContactChannel(contact)) {
    errors.contact = 'Укажите корректный Telegram (@username), email или номер телефона.';
  }
  if (!VALID_SERVICE_IDS.has(serviceRaw)) {
    errors.serviceCategory = 'Выберите категорию услуги.';
  }
  if (description.length < 15) {
    errors.description = 'Кратко расскажите о проекте или процессе (минимум 15 символов).';
  }

  return {
    valid: Object.keys(errors).length === 0 && website.length === 0,
    isSpamHoneypot: website.length > 0,
    errors,
    sanitized: {
      name,
      company,
      contact,
      serviceCategory,
      description,
      callSlot: callSlot || undefined,
      website,
    },
  };
}

export function formatContactMessage(data: ContactSubmissionInput): string {
  const lines = [
    'Заявка на проект — ProductFlow.ai',
    '',
    `Имя: ${data.name}`,
    data.company ? `Компания: ${data.company}` : null,
    `Контакт: ${data.contact}`,
    `Услуга: ${SERVICE_LABEL_MAP[data.serviceCategory] ?? data.serviceCategory}`,
    data.callSlot ? `Слот для созвона: ${data.callSlot}` : null,
    '',
    `Описание проекта:\n${data.description}`,
  ].filter((line): line is string => line !== null);

  return lines.join('\n');
}

export function buildContactTelegramUrl(data: ContactSubmissionInput): string {
  return `${TELEGRAM_BASE_URL}?text=${encodeURIComponent(formatContactMessage(data))}`;
}

export function createSlidingWindowRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, number[]>();

  return function checkRateLimit(key: string, nowMs = Date.now()): {
    allowed: boolean;
    retryAfterSec: number;
  } {
    const cutoff = nowMs - windowMs;
    const recent = (buckets.get(key) ?? []).filter((ts) => ts > cutoff);
    if (recent.length >= maxRequests) {
      const oldest = recent[0] ?? nowMs;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 1000));
      buckets.set(key, recent);
      return { allowed: false, retryAfterSec };
    }
    recent.push(nowMs);
    buckets.set(key, recent);
    return { allowed: true, retryAfterSec: 0 };
  };
}
