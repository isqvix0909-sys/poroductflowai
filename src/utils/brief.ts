import { BRIEF_SERVICE_OPTIONS, TELEGRAM_BASE_URL, type ServiceId } from '../data/content';

export interface BriefFormData {
  name: string;
  company: string;
  contact: string;
  services: ServiceId[];
  projectGoal: string;
}

export interface BriefValidationErrors {
  name?: string;
  contact?: string;
  services?: string;
  projectGoal?: string;
}

export interface SavedBrief {
  data: BriefFormData;
  message: string;
  telegramUrl: string;
  submittedAt: string;
}

export const BRIEF_STORAGE_KEY = 'productflow_ai_project_brief_v2';

export const EMPTY_BRIEF_FORM: BriefFormData = {
  name: '',
  company: '',
  contact: '',
  services: ['telegram'],
  projectGoal: '',
};

const CONTACT_PATTERNS = [
  /^@[a-zA-Z0-9_]{4,32}$/,
  /^(https?:\/\/)?(t\.me|telegram\.me)\/[a-zA-Z0-9_]{4,32}\/?$/i,
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  /^\+?[\d\s\-()]{10,18}$/,
];

const SERVICE_LABELS = Object.fromEntries(
  BRIEF_SERVICE_OPTIONS.map((item) => [item.id, item.label]),
) as Record<ServiceId, string>;

export function isValidContact(raw: string): boolean {
  const value = raw.trim();
  return value.length > 0 && CONTACT_PATTERNS.some((pattern) => pattern.test(value));
}

export function validateBrief(data: BriefFormData): BriefValidationErrors {
  const errors: BriefValidationErrors = {};

  if (data.name.trim().length < 2) {
    errors.name = 'Введите ваше имя (минимум 2 символа).';
  }
  if (!isValidContact(data.contact)) {
    errors.contact = 'Укажите Telegram (@username), email или номер телефона.';
  }
  if (data.services.length === 0) {
    errors.services = 'Выберите хотя бы одно направление.';
  }
  if (data.projectGoal.trim().length < 15) {
    errors.projectGoal = 'Кратко опишите задачу (минимум 15 символов).';
  }

  return errors;
}

export function toggleServiceSelection(current: ServiceId[], serviceId: ServiceId): ServiceId[] {
  return current.includes(serviceId)
    ? current.filter((id) => id !== serviceId)
    : [...current, serviceId];
}

export function ensureServiceSelected(current: ServiceId[], serviceId: ServiceId): ServiceId[] {
  return current.includes(serviceId) ? current : [...current, serviceId];
}

export function formatBriefMessage(data: BriefFormData): string {
  const selected = data.services.map((id) => SERVICE_LABELS[id]).join(', ');
  const lines = [
    'Заявка на проект — ProductFlow.ai',
    '',
    `Имя: ${data.name.trim()}`,
    `Контакт: ${data.contact.trim()}`,
  ];

  if (data.company.trim()) {
    lines.push(`Компания: ${data.company.trim()}`);
  }

  lines.push(`Направления: ${selected}`, `Цель проекта: ${data.projectGoal.trim()}`);
  return lines.join('\n');
}

export function buildTelegramShareUrl(message: string): string {
  return `${TELEGRAM_BASE_URL}?text=${encodeURIComponent(message)}`;
}

export function createSavedBrief(data: BriefFormData, now = new Date()): SavedBrief {
  const cleanData: BriefFormData = {
    name: data.name.trim(),
    company: data.company.trim(),
    contact: data.contact.trim(),
    services: [...data.services],
    projectGoal: data.projectGoal.trim(),
  };

  const message = formatBriefMessage(cleanData);
  return {
    data: cleanData,
    message,
    telegramUrl: buildTelegramShareUrl(message),
    submittedAt: now.toISOString(),
  };
}

export function loadSavedBriefFromStorage(storage: Pick<Storage, 'getItem'>): SavedBrief | null {
  try {
    const raw = storage.getItem(BRIEF_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedBrief> | null;
    if (
      !parsed?.data ||
      typeof parsed.message !== 'string' ||
      typeof parsed.telegramUrl !== 'string'
    ) {
      return null;
    }
    return parsed as SavedBrief;
  } catch {
    return null;
  }
}

export function saveBriefToStorage(storage: Pick<Storage, 'setItem'>, brief: SavedBrief): void {
  try {
    storage.setItem(BRIEF_STORAGE_KEY, JSON.stringify(brief));
  } catch {
    // Storage quota or private browsing restriction
  }
}

export function clearSavedBriefFromStorage(storage: Pick<Storage, 'removeItem'>): void {
  try {
    storage.removeItem(BRIEF_STORAGE_KEY);
  } catch {
    // Storage quota or private browsing restriction
  }
}
