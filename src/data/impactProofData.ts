export interface ImpactMetricData {
  id: string;
  value: string;
  unit: { ru: string; en: string };
  label: { ru: string; en: string };
  context: { ru: string; en: string };
}

export interface ClientOutcomeData {
  id: string;
  index: string;
  author: { ru: string; en: string };
  role: { ru: string; en: string };
  company: { ru: string; en: string };
  before: { ru: string; en: string };
  change: { ru: string; en: string };
  outcome: { ru: string; en: string };
  highlightMetric: { ru: string; en: string };
}

export const IMPACT_METRICS: ImpactMetricData[] = [
  {
    id: 'lead-handling',
    value: '−68%',
    unit: { ru: 'ручной рутины', en: 'manual routine' },
    label: { ru: 'Обработка входящих заявок', en: 'Inbound Lead Handling Time' },
    context: {
      ru: 'За первые 60 дней после запуска автоквалификации и синхронизации с CRM',
      en: 'Measured over the first 60 days after automated triage & CRM sync launch',
    },
  },
  {
    id: 'first-response',
    value: '14 сек',
    unit: { ru: 'средний ответ 24/7', en: 'median reply 24/7' },
    label: { ru: 'Первый ответ в мессенджерах', en: 'First Response in Messengers' },
    context: {
      ru: 'Вместо 22–45 минут ожидания ответа менеджера в Telegram и WhatsApp',
      en: 'Down from 22–45 minute manual wait times across Telegram & WhatsApp',
    },
  },
  {
    id: 'crm-velocity',
    value: '×2.8',
    unit: { ru: 'быстрее в сделку', en: 'faster to pipeline' },
    label: { ru: 'Переход диалога в CRM', en: 'Chat-to-CRM Velocity' },
    context: {
      ru: 'Структурированные карточки сделок без ручного копирования контактов',
      en: 'Structured CRM deals generated automatically with zero copy-pasting',
    },
  },
  {
    id: 'sync-accuracy',
    value: '99.4%',
    unit: { ru: 'точность обмена', en: 'sync accuracy' },
    label: { ru: 'Синхронизация заказов и остатков', en: 'Order & Inventory Sync' },
    context: {
      ru: 'Очереди повторов и ключи идемпотентности исключают потерю заказов',
      en: 'Idempotent webhook queues eliminate duplicate or dropped order events',
    },
  },
];

export const CLIENT_OUTCOMES: ClientOutcomeData[] = [
  {
    id: 'retail-mini-app',
    index: '01',
    author: { ru: 'Дмитрий Соколов', en: 'Dmitry Sokolov' },
    role: { ru: 'Операционный директор', en: 'Chief Operating Officer' },
    company: { ru: 'NordCraft Retail', en: 'NordCraft Retail' },
    before: {
      ru: 'Менеджеры вручную принимали заказы в трёх чатах и переносили позиции в таблицы, теряя до 18% вечерних обращений.',
      en: 'Managers handled orders manually across three chats and spreadsheets, losing up to 18% of evening inquiries.',
    },
    change: {
      ru: 'Запустили Telegram Mini App с каталогом, оплатой по СБП и двусторонней синхронизацией остатков с 1С и amoCRM.',
      en: 'Launched a Telegram Mini App storefront with instant checkout and two-way ERP & amoCRM stock sync.',
    },
    outcome: {
      ru: 'Время оформления заказа сократилось с 11 минут до 90 секунд, а конверсия из диалога в оплату выросла на 34% за квартал.',
      en: 'Order checkout time dropped from 11 minutes to 90 seconds, lifting chat-to-paid conversion by 34% in one quarter.',
    },
    highlightMetric: { ru: '+34% к конверсии за 90 дней', en: '+34% conversion in 90 days' },
  },
  {
    id: 'b2b-support-ai',
    index: '02',
    author: { ru: 'Елена Морозова', en: 'Elena Morozova' },
    role: { ru: 'Руководитель клиентского сервиса', en: 'Head of Customer Operations' },
    company: { ru: 'Vektor Logistics', en: 'Vektor Logistics' },
    before: {
      ru: 'Команда из 6 операторов ежедневно отвечала на 400+ однотипных вопросов по статусам грузов и документам в WhatsApp.',
      en: 'Six agents answered 400+ repetitive shipment status and paperwork inquiries daily on WhatsApp.',
    },
    change: {
      ru: 'Внедрили AI-слой поддержки по базе знаний с проверкой статусов через API и мгновенной эскалацией сложных кейсов в Битрикс24.',
      en: 'Deployed a grounded AI support layer with live tracking API lookups and clean Bitrix24 escalations.',
    },
    outcome: {
      ru: '72% типовых обращений закрываются автоматически без участия оператора, а SLA по сложным кейсам улучшился вдвое.',
      en: '72% of routine tickets resolve autonomously, while complex-case SLA response times improved by 2×.',
    },
    highlightMetric: { ru: '72% тикетов на автопилоте', en: '72% automated ticket resolution' },
  },
  {
    id: 'saas-ops-sync',
    index: '03',
    author: { ru: 'Артём Громов', en: 'Artem Gromov' },
    role: { ru: 'Сооснователь', en: 'Co-Founder' },
    company: { ru: 'Kinetik Studio Group', en: 'Kinetik Studio Group' },
    before: {
      ru: 'После закрытия сделки команда тратила по 40 минут на ручное создание рабочих пространств, счетов и уведомлений в чатах.',
      en: 'After closing a deal, ops spent 40 minutes manually provisioning workspaces, invoices, and team alerts.',
    },
    change: {
      ru: 'Собрали событийный интеграционный хаб между CRM, Notion, Stripe и внутренним веб-порталом на Node.js и PostgreSQL.',
      en: 'Engineered an event-driven sync hub linking CRM, Notion, Stripe, and a custom Node.js + PostgreSQL portal.',
    },
    outcome: {
      ru: 'Онбординг нового клиента занимает меньше 20 секунд, освободив команде 64 рабочих часа каждый месяц.',
      en: 'Client onboarding now completes in under 20 seconds, reclaiming 64 team hours every month.',
    },
    highlightMetric: { ru: '64 ч/мес экономии команды', en: '64 team hrs/mo reclaimed' },
  },
];
