import type { ServiceId } from '../data/content';

export type SandboxChannel = 'telegram' | 'whatsapp' | 'web';
export type SandboxLang = 'ru' | 'en';
export type DetectedIntent = 'sales' | 'support' | 'order' | 'integration';
export type PriorityLevel = 'high' | 'medium' | 'normal';

export interface SandboxPreset {
  id: string;
  channel: SandboxChannel;
  label: { ru: string; en: string };
  message: { ru: string; en: string };
}

export interface SandboxSimulationResult {
  channel: SandboxChannel;
  intent: DetectedIntent;
  intentLabel: string;
  priority: PriorityLevel;
  priorityLabel: string;
  recommendedService: ServiceId;
  detectedSystems: string[];
  extractedBudget: string;
  crmStage: string;
  assignedQueue: string;
  leadId: string;
  latencyMs: number;
  autoReply: string;
  crmPayload: {
    title: string;
    channel: string;
    stage: string;
    priority: string;
    systems: string;
    owner: string;
  };
  steps: {
    index: string;
    title: string;
    detail: string;
    metric: string;
  }[];
}

export const SANDBOX_PRESETS: SandboxPreset[] = [
  {
    id: 'mini-app-sales',
    channel: 'telegram',
    label: {
      ru: 'Заявка на Telegram Mini App + amoCRM',
      en: 'Telegram Mini App + amoCRM Lead',
    },
    message: {
      ru: 'Здравствуйте! У нас магазин электроники, ~140 заказов в день. Хотим Telegram Mini App с каталогом, оплатой через ЮKassa и автоматической передачей сделок в amoCRM. Бюджет до 450 000 ₽, нужно запуститься за месяц.',
      en: 'Hi! We run an electronics store with ~140 daily orders. We need a Telegram Mini App catalog with Stripe checkout and instant deal sync into amoCRM. Budget around $5,500, aiming to launch in 4 weeks.',
    },
  },
  {
    id: 'whatsapp-support',
    channel: 'whatsapp',
    label: {
      ru: 'Срочный тикет поддержки в WhatsApp',
      en: 'Urgent WhatsApp Support Escalation',
    },
    message: {
      ru: 'Срочно! Клиент оплатил заказ #4821 через WhatsApp, но статус в Битрикс24 не обновился и склад не получил заявку. Нужно автоматически сверять оплаты и уведомлять менеджера.',
      en: 'Urgent! A customer paid for order #4821 via WhatsApp, but the status in Bitrix24 never updated and fulfillment missed it. We need automated payment verification and operator alerts.',
    },
  },
  {
    id: 'erp-sync',
    channel: 'web',
    label: {
      ru: 'Интеграция 1С, сайта и AI-обработки',
      en: '1C ERP, Web & AI Data Pipeline',
    },
    message: {
      ru: 'Нужно связать заявки с сайта и таблицы Google Sheets с 1С и PostgreSQL. Сейчас менеджеры вручную разбирают 60 писем в день и переносят номенклатуру — хотим AI-парсинг и автосинхронизацию.',
      en: 'We need to connect web leads and Google Sheets with our ERP and PostgreSQL database. Managers manually parse 60 inbound requests daily—we want AI extraction and automated two-way sync.',
    },
  },
];

const SYSTEM_DETECTORS: { label: string; pattern: RegExp }[] = [
  { label: 'Telegram', pattern: /telegram|телеграм|тг|mini app/i },
  { label: 'WhatsApp', pattern: /whatsapp|вотсап|ватсап/i },
  { label: 'amoCRM', pattern: /amocrm|амосрм|амо/i },
  { label: 'Битрикс24', pattern: /битрикс|bitrix/i },
  { label: '1С', pattern: /(^|[^a-zа-яё0-9])1[сc]($|[^a-zа-яё0-9])/i },
  { label: 'ЮKassa', pattern: /юkassa|юкасса|yookassa/i },
  { label: 'Stripe', pattern: /stripe|страйп/i },
  { label: 'PostgreSQL', pattern: /postgres|бд|баз[ауы]/i },
  { label: 'Google Sheets', pattern: /sheets|таблиц/i },
  { label: 'CRM', pattern: /\bcrm\b|срм/i },
  { label: 'AI / LLM', pattern: /\bai\b|\bии\b|gpt|gemini|парсинг|ассистент/i },
];

export function simulateLeadPipeline(
  rawMessage: string,
  channel: SandboxChannel,
  lang: SandboxLang,
): SandboxSimulationResult {
  const text = rawMessage.trim();
  const lower = text.toLowerCase();

  // Detect systems mentioned
  const detectedSystems = SYSTEM_DETECTORS.filter((d) => d.pattern.test(text)).map((d) => d.label);
  const uniqueSystems = Array.from(new Set(detectedSystems));
  if (uniqueSystems.length === 0) {
    uniqueSystems.push(channel === 'telegram' ? 'Telegram' : channel === 'whatsapp' ? 'WhatsApp' : 'REST API');
    uniqueSystems.push('CRM');
  }

  // Detect intent
  let intent: DetectedIntent = 'sales';
  if (/срочн|ошибк|не обнов|проблем|слом|urgent|failed|missed|ticket|поддержк|support/i.test(lower)) {
    intent = 'support';
  } else if (/синхрон|интеграц|связать|1с|erp|postgres|webhook|sync|api|sheets|парсинг/i.test(lower)) {
    intent = 'integration';
  } else if (/заказ|каталог|корзин|доставк|оплат|order|checkout|store|магазин/i.test(lower)) {
    intent = 'order';
  }

  // Detect priority
  let priority: PriorityLevel = 'medium';
  if (/срочн|критич|немедл|сегодня|urgent|asap|immediately|failed/i.test(lower)) {
    priority = 'high';
  } else if (/бюджет|budget|\$|₽|руб|заказ|месяц|weeks|140|60/i.test(lower)) {
    priority = 'medium';
  } else {
    priority = 'normal';
  }

  // Extract budget or volume snippet
  const budgetMatch =
    text.match(/(\d[\d\s.,]{1,12}\s?(?:₽|руб\.?|тыс\.?|млн|\$|usd|eur))/i) ??
    text.match(/(\$\s?\d[\d\s.,]{1,10})/i);
  const extractedBudget = budgetMatch
    ? budgetMatch[1].trim()
    : lang === 'en'
      ? 'To be scoped on discovery call'
      : 'Уточняется на разборе задачи';

  // Recommended service
  let recommendedService: ServiceId = 'ai-solutions';
  if (/mini app|телеграм|telegram/i.test(lower) && intent !== 'integration') {
    recommendedService = 'telegram';
  } else if (/whatsapp|вотсап|ватсап/i.test(lower)) {
    recommendedService = 'whatsapp';
  } else if (intent === 'integration') {
    recommendedService = 'integrations';
  } else if (intent === 'support') {
    recommendedService = 'ai-solutions';
  } else if (intent === 'order') {
    recommendedService = 'automation';
  }

  // Deterministic short Lead ID based on text hash
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const leadCode = Math.abs(hash % 9000) + 1000;
  const leadId = `PF-${leadCode}`;
  const latencyMs = 310 + (Math.abs(hash) % 240);

  const channelDisplay =
    channel === 'telegram' ? 'Telegram' : channel === 'whatsapp' ? 'WhatsApp' : lang === 'en' ? 'Web Form' : 'Веб-форма';

  const intentLabels: Record<SandboxLang, Record<DetectedIntent, string>> = {
    ru: {
      sales: 'Новая заявка / Квалификация лида',
      support: 'Срочный тикет / Эскалация поддержки',
      order: 'Коммерческий контур / Автоматизация заказов',
      integration: 'Системная интеграция и синхронизация данных',
    },
    en: {
      sales: 'Inbound Lead Qualification',
      support: 'Urgent Support Triage & Escalation',
      order: 'Commerce & Order Pipeline',
      integration: 'System Integration & Data Sync',
    },
  };

  const priorityLabels: Record<SandboxLang, Record<PriorityLevel, string>> = {
    ru: { high: 'Высокий (SLA < 5 мин)', medium: 'Целевой лид (SLA < 15 мин)', normal: 'Стандартный' },
    en: { high: 'High (SLA < 5 min)', medium: 'Qualified Lead (SLA < 15 min)', normal: 'Standard' },
  };

  const crmStages: Record<SandboxLang, Record<DetectedIntent, string>> = {
    ru: {
      sales: 'Квалифицирован · Назначен созвон',
      support: 'Приоритетный инцидент · Передан инженеру',
      order: 'Запрос коммерции · Оценка архитектуры',
      integration: 'Технический аудит API · В очереди',
    },
    en: {
      sales: 'Qualified · Discovery Call',
      support: 'Priority Incident · Assigned Engineer',
      order: 'Commerce Scope · Architecture Review',
      integration: 'API Contract Audit · Queued',
    },
  };

  const queues: Record<SandboxLang, Record<DetectedIntent, string>> = {
    ru: {
      sales: 'Отдел решений · Ведущий архитектор',
      support: 'Дежурная линия · Инженер SLA',
      order: 'Команда Telegram & E-commerce',
      integration: 'Backend & Integrations Team',
    },
    en: {
      sales: 'Solutions Desk · Lead Architect',
      support: 'On-Call Desk · SLA Engineer',
      order: 'Telegram & Commerce Team',
      integration: 'Backend & Integrations Team',
    },
  };

  const systemsJoined = uniqueSystems.slice(0, 4).join(' + ');

  const autoReply =
    lang === 'en'
      ? intent === 'support'
        ? `Received (${leadId}). I flagged the ${systemsJoined} sync issue as high priority and attached the full context to our SLA engineer. Expect a live update in ${channelDisplay} within 5 minutes.`
        : `Thank you! Your request (${leadId}) for ${systemsJoined} has been logged in our CRM (${extractedBudget}). Would you like to book a 15-minute architecture walkthrough today or tomorrow?`
      : intent === 'support'
        ? `Обращение ${leadId} принято. Зафиксировали сбой синхронизации (${systemsJoined}) с высоким приоритетом и передали дежурному инженеру с полным контекстом. Ответим в ${channelDisplay} в течение 5 минут.`
        : `Спасибо! Заявка ${leadId} по связке ${systemsJoined} уже создана в CRM (${extractedBudget}). Подскажите, удобно ли провести 15-минутный разбор архитектуры сегодня или завтра?`;

  const crmTitle =
    lang === 'en'
      ? `${leadId} · ${systemsJoined}`
      : `${leadId} · ${systemsJoined}`;

  const steps =
    lang === 'en'
      ? [
          {
            index: '01',
            title: 'Inbound Capture',
            detail: `Normalized webhook payload from ${channelDisplay} (${text.length} chars) with deduplication key ${leadId}.`,
            metric: '42 ms',
          },
          {
            index: '02',
            title: 'AI Qualification & Entity Extraction',
            detail: `Classified as "${intentLabels.en[intent]}". Extracted stack: ${systemsJoined}.`,
            metric: `${Math.round(latencyMs * 0.55)} ms`,
          },
          {
            index: '03',
            title: 'CRM Record Sync',
            detail: `Created deal "${crmTitle}" in stage "${crmStages.en[intent]}" → ${queues.en[intent]}.`,
            metric: `${Math.round(latencyMs * 0.25)} ms`,
          },
          {
            index: '04',
            title: 'Auto-Reply & Routing',
            detail: `Delivered grounded reply to ${channelDisplay} and dispatched team alert with structured summary.`,
            metric: `${latencyMs} ms total`,
          },
        ]
      : [
          {
            index: '01',
            title: 'Приём сообщения',
            detail: `Вебхук из канала ${channelDisplay} (${text.length} симв.) нормализован с ключом идемпотентности ${leadId}.`,
            metric: '42 мс',
          },
          {
            index: '02',
            title: 'AI-квалификация и сущности',
            detail: `Определён тип: «${intentLabels.ru[intent]}». Распознанный стек: ${systemsJoined}.`,
            metric: `${Math.round(latencyMs * 0.55)} мс`,
          },
          {
            index: '03',
            title: 'Запись в CRM',
            detail: `Создана карточка «${crmTitle}» на этапе «${crmStages.ru[intent]}» → ${queues.ru[intent]}.`,
            metric: `${Math.round(latencyMs * 0.25)} мс`,
          },
          {
            index: '04',
            title: 'Автоответ и маршрутизация',
            detail: `Отправлен персонализированный ответ в ${channelDisplay} и структурированное уведомление команде.`,
            metric: `${latencyMs} мс всего`,
          },
        ];

  return {
    channel,
    intent,
    intentLabel: intentLabels[lang][intent],
    priority,
    priorityLabel: priorityLabels[lang][priority],
    recommendedService,
    detectedSystems: uniqueSystems,
    extractedBudget,
    crmStage: crmStages[lang][intent],
    assignedQueue: queues[lang][intent],
    leadId,
    latencyMs,
    autoReply,
    crmPayload: {
      title: crmTitle,
      channel: channelDisplay,
      stage: crmStages[lang][intent],
      priority: priorityLabels[lang][priority],
      systems: systemsJoined,
      owner: queues[lang][intent],
    },
    steps,
  };
}
