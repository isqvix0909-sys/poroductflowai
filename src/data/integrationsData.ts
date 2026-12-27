import type { ServiceId } from './content';

export type IntegrationCategory = 'all' | 'messengers' | 'crm' | 'ai-data' | 'payments';

export interface IntegrationItem {
  id: string;
  name: string;
  category: Exclude<IntegrationCategory, 'all'>;
  categoryLabel: { ru: string; en: string };
  tagline: { ru: string; en: string };
  launchTime: { ru: string; en: string };
  trigger: { ru: string; en: string };
  action: { ru: string; en: string };
  syncedWith: string[];
  scenarioTitle: { ru: string; en: string };
  scenarioDescription: { ru: string; en: string };
  relatedService: ServiceId;
}

export const INTEGRATION_CATEGORIES: { id: IntegrationCategory; label: { ru: string; en: string } }[] = [
  { id: 'all', label: { ru: 'Все системы', en: 'All Systems' } },
  { id: 'messengers', label: { ru: 'Мессенджеры', en: 'Messengers' } },
  { id: 'crm', label: { ru: 'CRM и учёт', en: 'CRM & ERP' } },
  { id: 'ai-data', label: { ru: 'AI и данные', en: 'AI & Data' } },
  { id: 'payments', label: { ru: 'Платежи и API', en: 'Payments & API' } },
];

export const INTEGRATIONS_LIST: IntegrationItem[] = [
  {
    id: 'telegram',
    name: 'Telegram Bot & Mini Apps',
    category: 'messengers',
    categoryLabel: { ru: 'Мессенджеры', en: 'Messengers' },
    tagline: { ru: 'Витрины, личные кабинеты и автоворонки', en: 'Storefronts, portals & interactive funnels' },
    launchTime: { ru: '2–4 недели', en: '2–4 weeks' },
    trigger: { ru: 'Оформление заказа или заявка внутри Mini App', en: 'Order or lead submitted inside Mini App' },
    action: {
      ru: 'Проверка initData, создание сделки в CRM, выставление счёта и уведомление команды',
      en: 'Validate initData, create CRM deal, issue checkout link & notify ops team',
    },
    syncedWith: ['amoCRM', 'ЮKassa', 'PostgreSQL', 'Битрикс24'],
    scenarioTitle: { ru: 'Заказы и записи без выхода из Telegram', en: 'Zero-friction orders inside Telegram' },
    scenarioDescription: {
      ru: 'Клиент выбирает услугу или товар в быстром Mini App, оплачивает за 2 клика и получает живые статусы прямо в чате, пока склад и CRM синхронизируются автоматически.',
      en: 'Customers browse and pay inside a native Telegram Mini App while receiving live chat status updates as fulfillment and CRM sync automatically.',
    },
    relatedService: 'telegram',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Business API',
    category: 'messengers',
    categoryLabel: { ru: 'Мессенджеры', en: 'Messengers' },
    tagline: { ru: 'Официальные диалоги, квалификация и рассылки', en: 'Official messaging, qualification & alerts' },
    launchTime: { ru: '2–3 недели', en: '2–3 weeks' },
    trigger: { ru: 'Новое входящее сообщение клиента в WhatsApp', en: 'New inbound customer message on WhatsApp' },
    action: {
      ru: 'AI-классификация запроса, сбор контактов и передача оператору с краткой сводкой',
      en: 'AI intent triage, structured intake & seamless handoff to sales or support',
    },
    syncedWith: ['amoCRM', 'Битрикс24', 'AI / LLM', 'Google Sheets'],
    scenarioTitle: { ru: 'Квалификация лидов 24/7 в WhatsApp', en: '24/7 Lead qualification on WhatsApp' },
    scenarioDescription: {
      ru: 'Система отвечает клиенту за 14 секунд, уточняет параметры заказа, фиксирует всю переписку в карточке CRM и назначает ответственного менеджера.',
      en: 'Responds in 14 seconds, captures structured order details, logs full history in CRM, and assigns the right account owner automatically.',
    },
    relatedService: 'whatsapp',
  },
  {
    id: 'amocrm',
    name: 'amoCRM',
    category: 'crm',
    categoryLabel: { ru: 'CRM и учёт', en: 'CRM & ERP' },
    tagline: { ru: 'Воронки продаж, автосделки и триггеры этапов', en: 'Sales pipelines, auto-deals & stage triggers' },
    launchTime: { ru: '1–2 недели', en: '1–2 weeks' },
    trigger: { ru: 'Смена этапа сделки или новая заявка из чата', en: 'Deal stage change or new chat intake' },
    action: {
      ru: 'Создание контакта без дублей, постановка задачи менеджеру и автосообщение клиенту',
      en: 'Deduplicated contact sync, automatic task assignment & client follow-up',
    },
    syncedWith: ['Telegram', 'WhatsApp', 'ЮKassa', '1С'],
    scenarioTitle: { ru: 'Нулевой ручной перенос лидов в amoCRM', en: 'Zero manual lead entry in amoCRM' },
    scenarioDescription: {
      ru: 'Каждый диалог из Telegram, WhatsApp и сайта превращается в аккуратную карточку сделки с бюджетом, источником и AI-резюме разговора.',
      en: 'Every conversation from Telegram, WhatsApp, and web forms turns into a structured deal card with budget, attribution, and AI call summary.',
    },
    relatedService: 'integrations',
  },
  {
    id: 'bitrix24',
    name: 'Битрикс24',
    category: 'crm',
    categoryLabel: { ru: 'CRM и учёт', en: 'CRM & ERP' },
    tagline: { ru: 'Сделки, задачи отделов и внутренние согласования', en: 'CRM deals, cross-team tasks & approvals' },
    launchTime: { ru: '2–3 недели', en: '2–3 weeks' },
    trigger: { ru: 'Подтверждённая оплата или переход сделки в работу', en: 'Confirmed payment or deal moved to production' },
    action: {
      ru: 'Генерация задач по отделам, резерв на складе и контрольные напоминания по SLA',
      en: 'Spawn department tasks, reserve inventory & enforce SLA escalations',
    },
    syncedWith: ['WhatsApp', 'Telegram', '1С', 'PostgreSQL'],
    scenarioTitle: { ru: 'Сквозной контур продаж и исполнения в Битрикс24', en: 'End-to-end fulfillment in Bitrix24' },
    scenarioDescription: {
      ru: 'Как только клиент оплатил заказ, Битрикс24 автоматически создаёт задачи на производство и доставку, а бот уведомляет клиента на каждом этапе.',
      en: 'Once payment clears, Bitrix24 dispatches fulfillment tasks across teams while messaging bots update the customer automatically.',
    },
    relatedService: 'automation',
  },
  {
    id: '1c',
    name: '1С:Предприятие',
    category: 'crm',
    categoryLabel: { ru: 'CRM и учёт', en: 'CRM & ERP' },
    tagline: { ru: 'Остатки, номенклатура, счета и акты', en: 'Inventory, catalog sync, invoices & accounting' },
    launchTime: { ru: '3–4 недели', en: '3–4 weeks' },
    trigger: { ru: 'Изменение остатков или закрытие заказа на витрине', en: 'Stock update or confirmed storefront order' },
    action: {
      ru: 'Двусторонний обмен через защищённый middleware с очередями повторов и сверкой',
      en: 'Two-way sync via resilient middleware with retry queues and conflict checks',
    },
    syncedWith: ['Telegram Mini App', 'amoCRM', 'Битрикс24', 'PostgreSQL'],
    scenarioTitle: { ru: 'Актуальные остатки и автосчета из 1С', en: 'Live ERP inventory & automated invoicing' },
    scenarioDescription: {
      ru: 'Цены и остатки из 1С мгновенно отражаются в Telegram Mini App и на сайте, а подтверждённые заказы возвращаются в 1С готовыми документами.',
      en: 'Pricing and stock levels stay live across storefronts while confirmed orders flow back into ERP as validated accounting documents.',
    },
    relatedService: 'integrations',
  },
  {
    id: 'notion-airtable',
    name: 'Notion & Airtable',
    category: 'ai-data',
    categoryLabel: { ru: 'AI и данные', en: 'AI & Data' },
    tagline: { ru: 'Базы знаний для AI, трекинг и контент-операции', en: 'AI knowledge bases, ops tracking & content hubs' },
    launchTime: { ru: '1–2 недели', en: '1–2 weeks' },
    trigger: { ru: 'Обновление регламента или новая запись в базе', en: 'Policy update or new database entry' },
    action: {
      ru: 'Переиндексация базы знаний AI-ассистента и синхронизация операционных дашбордов',
      en: 'Re-index AI assistant knowledge store and refresh ops dashboards',
    },
    syncedWith: ['AI / LLM', 'Telegram', 'Slack / Webhooks'],
    scenarioTitle: { ru: 'Живая база знаний для AI-поддержки', en: 'Live knowledge sync for AI support' },
    scenarioDescription: {
      ru: 'Редактируйте регламенты и прайс-листы в привычном Notion — AI-ассистенты в Telegram и WhatsApp автоматически подхватывают свежие правила.',
      en: 'Update SOPs and pricing directly in Notion—customer-facing AI assistants pick up the latest verified answers automatically.',
    },
    relatedService: 'ai-solutions',
  },
  {
    id: 'google-workspace',
    name: 'Google Sheets & Workspace',
    category: 'ai-data',
    categoryLabel: { ru: 'AI и данные', en: 'AI & Data' },
    tagline: { ru: 'Автоотчёты, выгрузки и календарь созвонов', en: 'Automated reports, sync pipelines & scheduling' },
    launchTime: { ru: '1–2 недели', en: '1–2 weeks' },
    trigger: { ru: 'Ежедневное расписание или закрытие смены', en: 'Scheduled daily digest or shift close' },
    action: {
      ru: 'Сбор сводных метрик из CRM и платежей, обновление отчётов и отправка выжимки в Telegram',
      en: 'Aggregate CRM and payment metrics, update sheets & deliver executive Telegram digest',
    },
    syncedWith: ['amoCRM', 'Telegram', 'PostgreSQL', 'ЮKassa'],
    scenarioTitle: { ru: 'Управленческая сводка без ручных таблиц', en: 'Automated executive reporting' },
    scenarioDescription: {
      ru: 'Вместо ручного копирования данных в конце дня система сама собирает выручку, конверсию и статусы заказов в чистые отчёты.',
      en: 'Replaces end-of-day spreadsheet copy-pasting with scheduled, verified revenue and pipeline summaries.',
    },
    relatedService: 'automation',
  },
  {
    id: 'ai-llm',
    name: 'Gemini / OpenAI API',
    category: 'ai-data',
    categoryLabel: { ru: 'AI и данные', en: 'AI & Data' },
    tagline: { ru: 'Ассистенты, парсинг документов и классификация', en: 'Grounded assistants, document parsing & triage' },
    launchTime: { ru: '2–4 недели', en: '2–4 weeks' },
    trigger: { ru: 'Свободный текст, PDF-счёт или голосовой запрос', en: 'Free-form message, invoice PDF or voice note' },
    action: {
      ru: 'Извлечение структурированного JSON, проверка по правилам и контролируемый ответ',
      en: 'Strict JSON extraction, policy guardrails & confidence-gated responses',
    },
    syncedWith: ['Telegram', 'WhatsApp', 'Notion', 'PostgreSQL'],
    scenarioTitle: { ru: 'Контролируемый AI-слой со строгими границами', en: 'Guardrailed AI orchestration layer' },
    scenarioDescription: {
      ru: 'AI отвечает строго по вашей документации, заполняет поля CRM и мгновенно передаёт сложные обращения человеку без галлюцинаций.',
      en: 'Answers strictly from your verified documentation, populates CRM fields, and escalates edge cases with concise human summaries.',
    },
    relatedService: 'ai-solutions',
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL & Custom DB',
    category: 'ai-data',
    categoryLabel: { ru: 'AI и данные', en: 'AI & Data' },
    tagline: { ru: 'Единое хранилище заказов, ролей и истории', en: 'Single source of truth for orders, roles & logs' },
    launchTime: { ru: '2–5 недель', en: '2–5 weeks' },
    trigger: { ru: 'Любое событие в боте, админке или внешнем API', en: 'Any event across bots, portals or APIs' },
    action: {
      ru: 'Транзакционная запись, аудит-лог изменений и мгновенная выдача в веб-панель',
      en: 'Transactional persistence, audit logging & real-time admin portal views',
    },
    syncedWith: ['React Admin', 'Telegram Mini App', '1С', 'REST API'],
    scenarioTitle: { ru: 'Собственная платформа вместо хаоса таблиц', en: 'Dedicated operational database & portal' },
    scenarioDescription: {
      ru: 'Надёжная база данных и кастомная админ-панель объединяют все заказы, права сотрудников и историю операций в одном быстром интерфейсе.',
      en: 'Unifies orders, team permissions, and audit trails inside a fast, custom-built web portal.',
    },
    relatedService: 'custom-software',
  },
  {
    id: 'yookassa',
    name: 'ЮKassa',
    category: 'payments',
    categoryLabel: { ru: 'Платежи и API', en: 'Payments & API' },
    tagline: { ru: 'Оплата по СБП, картам и авточеки 54-ФЗ', en: 'Instant card/SBP payments & fiscal receipts' },
    launchTime: { ru: '1–2 недели', en: '1–2 weeks' },
    trigger: { ru: 'Успешный платёжный вебхук от ЮKassa', en: 'Verified payment webhook confirmation' },
    action: {
      ru: 'Автовыдача доступа или товара, закрытие счёта в CRM и отправка чека в Telegram',
      en: 'Unlock access or fulfillment, mark CRM deal paid & deliver receipt in chat',
    },
    syncedWith: ['Telegram Mini App', 'amoCRM', 'Битрикс24', '1С'],
    scenarioTitle: { ru: 'Оплата и выдача без участия менеджера', en: 'Automated checkout & instant fulfillment' },
    scenarioDescription: {
      ru: 'Клиент оплачивает заказ прямо в Telegram — система проверяет подпись вебхука, открывает доступ или передаёт заказ в доставку за секунды.',
      en: 'Validates payment webhooks cryptographically and triggers immediate fulfillment or subscription activation.',
    },
    relatedService: 'telegram',
  },
  {
    id: 'stripe',
    name: 'Stripe',
    category: 'payments',
    categoryLabel: { ru: 'Платежи и API', en: 'Payments & API' },
    tagline: { ru: 'Международные подписки, инвойсы и вебхуки', en: 'Global subscriptions, invoicing & webhooks' },
    launchTime: { ru: '1–2 недели', en: '1–2 weeks' },
    trigger: { ru: 'Подписка оформлена, продлена или не прошла оплата', en: 'Subscription created, renewed or payment failed' },
    action: {
      ru: 'Управление правами в личном кабинете, напоминания об оплате и обновление биллинга',
      en: 'Sync portal entitlements, trigger smart dunning messages & update CRM billing',
    },
    syncedWith: ['Custom Portal', 'Telegram', 'PostgreSQL', 'CRM'],
    scenarioTitle: { ru: 'Рекуррентный биллинг для международных продуктов', en: 'Automated global SaaS & membership billing' },
    scenarioDescription: {
      ru: 'Полный цикл подписок, триалов и уведомлений о продлении с мгновенным отражением статусов в вашем веб-приложении и CRM.',
      en: 'End-to-end subscription lifecycles, trials, and renewal alerts synchronized cleanly with your web app and CRM.',
    },
    relatedService: 'custom-software',
  },
  {
    id: 'rest-webhooks',
    name: 'REST / Webhooks API',
    category: 'payments',
    categoryLabel: { ru: 'Платежи и API', en: 'Payments & API' },
    tagline: { ru: 'Нестандартные шлюзы, очереди и интеграции', en: 'Custom gateways, retry queues & bespoke APIs' },
    launchTime: { ru: '2–3 недели', en: '2–3 weeks' },
    trigger: { ru: 'HTTP-вебхук или событие по расписанию', en: 'Signed HTTP webhook or scheduled event' },
    action: {
      ru: 'Валидация схемы, дедупликация, ретраи с backoff и алерты при сбое внешнего API',
      en: 'Schema validation, idempotency, exponential retries & failure alerting',
    },
    syncedWith: ['Любая CRM', 'ERP / Склад', 'Службы доставки', 'Внутреннее ПО'],
    scenarioTitle: { ru: 'Отказоустойчивый мост между любыми сервисами', en: 'Resilient middleware between any two systems' },
    scenarioDescription: {
      ru: 'Если у сервиса есть API или вебхуки, мы свяжем его с вашим контуром без хрупких костылей и потери событий при пиковых нагрузках.',
      en: 'Connects proprietary APIs, logistics providers, and legacy tools with full idempotency and failure recovery.',
    },
    relatedService: 'integrations',
  },
];
