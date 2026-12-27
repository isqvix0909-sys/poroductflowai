import {
  ABOUT_PRINCIPLES,
  BENTO_SERVICES,
  BRIEF_SERVICE_OPTIONS,
  BUSINESS_SOLUTIONS,
  CONNECTED_SOLUTIONS,
  DEMO_PROJECTS,
  FAQ_ITEMS,
  NAV_LINKS,
  PROCESS_STAGES,
  WHY_PRINCIPLES,
  type BusinessSolutionData,
  type ConnectedSolutionNode,
  type DemoProjectData,
  type FaqItemData,
  type ProcessStageData,
  type ServiceCardData,
  type ServiceId,
  type WhyPrincipleData,
} from './content';
import type { AppLang } from '../i18n/LanguageContext';

export const NAV_LINKS_EN = [
  { path: '/', label: 'Home' },
  { path: '/services', label: 'Services' },
  { path: '/solutions', label: 'Solutions' },
  { path: '/projects', label: 'Projects' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
] as const;

export const BRIEF_SERVICE_OPTIONS_EN: { id: ServiceId; label: string }[] = [
  { id: 'telegram', label: 'Telegram Bots & Mini Apps' },
  { id: 'whatsapp', label: 'WhatsApp Automation' },
  { id: 'ai-solutions', label: 'AI Solutions' },
  { id: 'automation', label: 'Business Automation' },
  { id: 'custom-software', label: 'Custom Software Development' },
  { id: 'integrations', label: 'API & CRM Integrations' },
];

export const BENTO_SERVICES_EN: ServiceCardData[] = [
  {
    ...BENTO_SERVICES[0],
    title: 'Telegram Development',
    shortTitle: 'Telegram Bots & Mini Apps',
    shortDescription: 'Telegram bots, Mini Apps, order flows, and operational admin interfaces.',
    fullSummary:
      'Custom Telegram bots and Mini Apps engineered around your catalog, booking logic, customer portals, and internal workflows.',
    capabilities: [
      'Structured Telegram bots for lead capture and customer messaging',
      'Telegram Mini Apps for storefronts, booking portals, and client accounts',
      'Product catalogs, cart flows, and order lifecycle automation',
      'Admin dashboards and instant operational team notifications',
    ],
    idealFor: 'E-commerce brands, service companies, and communities running inside Telegram',
  },
  {
    ...BENTO_SERVICES[1],
    title: 'WhatsApp Automation',
    shortTitle: 'WhatsApp Automation',
    shortDescription: 'Customer dialogue automation, lead intake, and CRM-connected messaging.',
    fullSummary:
      'Structured WhatsApp Business automation handling routine inquiries, bookings, status notifications, and seamless human escalation.',
    capabilities: [
      'Customer dialogue automation and first-line lead qualification',
      'Structured intake for requests, appointments, and orders',
      'Triggered notifications, confirmations, and status updates',
      'Support routing integrated with your CRM and ticketing tools',
    ],
    idealFor: 'Sales and support teams handling high daily WhatsApp conversation volume',
  },
  {
    ...BENTO_SERVICES[2],
    title: 'AI Solutions',
    shortTitle: 'AI Assistants',
    shortDescription: 'Grounded AI assistants, smart support triage, data extraction, and workflows.',
    fullSummary:
      'Documentation-grounded AI assistants and data processing pipelines integrated directly into messengers and internal tools with strict guardrails.',
    capabilities: [
      'AI assistants grounded in your product catalog and internal docs',
      'Intelligent support with transparent escalation to human agents',
      'Data extraction, thread summarization, and document triage',
      'Applied AI integrations embedded inside live business processes',
    ],
    idealFor: 'Support, sales, and operations teams handling repetitive text-heavy requests',
  },
  {
    ...BENTO_SERVICES[3],
    title: 'Business Automation',
    shortTitle: 'Business Automation',
    shortDescription: 'End-to-end process automation, order processing, task routing, and ops.',
    fullSummary:
      'Event-driven process automation uniting disconnected departments, eliminating manual handoffs, and keeping orders and tasks flowing smoothly.',
    capabilities: [
      'Cross-department workflow automation and approval routing',
      'Automated order processing and fulfillment notifications',
      'Internal operations control and automatic task assignment',
      'Scheduled reporting and continuous data synchronization',
    ],
    idealFor: 'Growing companies outgrowing manual coordination and spreadsheet chaos',
  },
  {
    ...BENTO_SERVICES[4],
    title: 'Custom Software',
    shortTitle: 'Custom Software',
    shortDescription: 'Web applications, admin panels, internal tools, and client portals.',
    fullSummary:
      'Bespoke web applications, operational tools, and client portals built around your exact business rules instead of rigid templates.',
    capabilities: [
      'Modern web apps with crisp operational interfaces',
      'Admin panels for orders, catalogs, and team workflows',
      'Internal business tools replacing fragmented spreadsheets',
      'Client portals and custom multi-user platforms',
    ],
    idealFor: 'Companies whose workflows outgrew off-the-shelf SaaS and manual workarounds',
  },
  {
    ...BENTO_SERVICES[5],
    title: 'System Integrations',
    shortTitle: 'API & CRM Integrations',
    shortDescription: 'API middleware, CRM sync, databases, payment gateways, and external services.',
    fullSummary:
      'Resilient API gateways and sync layers uniting CRMs, databases, payment providers, ERP systems, and messengers into one coherent platform.',
    capabilities: [
      'Custom REST and webhook integrations between any platforms',
      'Two-way CRM synchronization (deals, contacts, pipeline stages)',
      'Database synchronization and structured data pipelines',
      'Payment gateways, logistics APIs, and third-party services',
    ],
    idealFor: 'Businesses running multiple specialized tools that need reliable live sync',
  },
];

export const BUSINESS_SOLUTIONS_EN: BusinessSolutionData[] = [
  {
    ...BUSINESS_SOLUTIONS[0],
    category: 'Communications',
    title: 'Customer Communication',
    problem:
      'Inquiries arrive across Telegram, WhatsApp, and web forms without a unified intake flow, delaying replies and losing context.',
    approach:
      'We connect channels through a single routing layer with structured data intake and instant CRM logging.',
    improvement:
      'Every dialogue begins with clear context, consistent quality, and an assigned team owner.',
    connectedLayers: ['Telegram & WhatsApp', 'Lead Intake', 'CRM Logging'],
  },
  {
    ...BUSINESS_SOLUTIONS[1],
    category: 'Sales',
    title: 'Sales Operations',
    problem:
      'Reps spend hours copying contacts from chats into CRM, repeating qualification questions, and tracking follow-ups manually.',
    approach:
      'We automate lead capture, qualification prompts, CRM deal creation, and rep routing directly from conversations.',
    improvement:
      'Your team focuses on closing qualified deals while the pipeline stays accurate without manual entry.',
    connectedLayers: ['Lead Qualification', 'CRM Sync', 'Auto Follow-up'],
  },
  {
    ...BUSINESS_SOLUTIONS[2],
    category: 'Commerce',
    title: 'Order Management',
    problem:
      'Orders across chats require manual confirmation, spreadsheet edits, and repetitive status messages.',
    approach:
      'We build a Telegram Mini App or web portal linked directly to stock, payment webhooks, and live status notifications.',
    improvement:
      'Orders move cleanly from checkout to fulfillment with full visibility for both team and customer.',
    connectedLayers: ['Mini App / Portal', 'Payment Webhooks', 'Order Statuses'],
  },
  {
    ...BUSINESS_SOLUTIONS[3],
    category: 'Support',
    title: 'Customer Support',
    problem:
      'Agents answer identical routine questions daily while complex cases wait in an unstructured queue.',
    approach:
      'We deploy a documentation-grounded AI assistant that answers routine inquiries and escalates edge cases with a crisp summary.',
    improvement:
      'Routine tickets resolve consistently in seconds while specialists receive pre-packaged context.',
    connectedLayers: ['AI Knowledge Base', 'Smart Routing', 'Human Escalation'],
  },
  {
    ...BUSINESS_SOLUTIONS[4],
    category: 'Analytics',
    title: 'Data Processing',
    problem:
      'Critical operational details sit trapped in free-form messages, invoices, requests, and scattered spreadsheets.',
    approach:
      'We engineer parsing and AI extraction pipelines with schema validation converting unstructured text into clean database records.',
    improvement:
      'Teams rely on clean, structured data ready for automation, search, and executive reporting.',
    connectedLayers: ['Schema Validation', 'AI Extraction', 'Clean Database'],
  },
  {
    ...BUSINESS_SOLUTIONS[5],
    category: 'Operations',
    title: 'Internal Workflows',
    problem:
      'Approvals, handoffs, and daily checklists rely on ad-hoc chat messages and silently slip through the cracks.',
    approach:
      'We build event-driven automation and lightweight internal panels with automatic task assignment and exception alerts.',
    improvement:
      'Operational steps execute predictably, reducing friction across every department.',
    connectedLayers: ['Task Dispatch', 'Admin Panels', 'Exception Alerts'],
  },
  {
    ...BUSINESS_SOLUTIONS[6],
    category: 'Infrastructure',
    title: 'System Integration',
    problem:
      'Separate tools for chats, CRM, ERP, and ops drift out of sync, forcing staff to reconcile records by hand.',
    approach:
      'We build fault-tolerant API middleware with deduplication, signed webhooks, and bidirectional sync.',
    improvement:
      'All connected services operate as a single digital environment with one reliable source of truth.',
    connectedLayers: ['REST / Webhooks', 'Two-Way Sync', 'Retry Queues'],
  },
];

export const CONNECTED_SOLUTIONS_EN: ConnectedSolutionNode[] = [
  {
    ...CONNECTED_SOLUTIONS[0],
    title: 'Customer Channels',
    summary: 'Unite Telegram, WhatsApp, and web intake so every inquiry enters a single structured stream.',
    connectionNote: 'Streams structured requests directly into data processing and routing.',
  },
  {
    ...CONNECTED_SOLUTIONS[1],
    title: 'Data Processing',
    summary: 'Parse requests, extract order details, and normalize unstructured messages with AI and validation.',
    connectionNote: 'Turns fragmented conversations into clean records ready for automation.',
  },
  {
    ...CONNECTED_SOLUTIONS[2],
    title: 'Automation',
    summary: 'Remove manual routine—confirmations, task dispatch, and status updates run automatically.',
    connectionNote: 'Triggers coordinated actions across messengers and internal teams.',
  },
  {
    ...CONNECTED_SOLUTIONS[3],
    title: 'System Integration',
    summary: 'Link CRM, databases, payment gateways, and internal software for real-time synchronization.',
    connectionNote: 'Keeps data consistent across every department with zero duplication.',
  },
  {
    ...CONNECTED_SOLUTIONS[4],
    title: 'Intelligent Workflows',
    summary: 'Combine AI assistants with deterministic business rules to handle edge cases and scale ops.',
    connectionNote: 'Closes the loop so your digital system adapts smoothly as your business grows.',
  },
];

export const PROCESS_STAGES_EN: ProcessStageData[] = [
  {
    number: '01',
    title: 'Discovery',
    shortDescription: 'We audit your business goals, bottlenecks, and live workflows.',
    detail:
      'We map how leads, messages, and operational data move through your company to design a pragmatic architecture with measurable ROI.',
    deliverable: 'Process map, technical architecture, scope & milestones',
  },
  {
    number: '02',
    title: 'Engineering',
    shortDescription: 'We design and build the exact system around your requirements.',
    detail:
      'We engineer bots, Mini Apps, AI assistants, internal portals, and API integrations tightly fitted to your existing stack.',
    deliverable: 'Production codebase, integrations & staging verification',
  },
  {
    number: '03',
    title: 'Launch',
    shortDescription: 'We deploy, stress-test, and evolve the system alongside you.',
    detail:
      'We verify edge cases in production, train your team, configure monitoring, and expand capabilities as volume grows.',
    deliverable: 'Production launch, team onboarding & ongoing support',
  },
];

export const DEMO_PROJECTS_EN: DemoProjectData[] = [
  {
    ...DEMO_PROJECTS[0],
    badge: 'ДЕМО-ПРОЕКТ',
    name: 'Telegram Commerce & Order Mini App',
    category: 'Telegram Development',
    brief:
      'Reference storefront architecture inside Telegram with real-time checkout, payment webhooks, and instant ops alerts.',
  },
  {
    ...DEMO_PROJECTS[1],
    badge: 'ДЕМО-ПРОЕКТ',
    name: 'Omnichannel AI Support & Routing Layer',
    category: 'AI Solutions',
    brief:
      'Reference architecture unifying WhatsApp and Telegram with grounded AI replies and structured human escalation.',
  },
  {
    ...DEMO_PROJECTS[2],
    badge: 'ДЕМО-ПРОЕКТ',
    name: 'CRM & Internal Operations Sync Hub',
    category: 'Business Automation',
    brief:
      'Modular integration hub synchronizing CRM deals, internal approval panels, and fulfillment triggers.',
  },
];

export const ABOUT_PRINCIPLES_EN = [
  {
    label: 'Tailored Architecture',
    detail: 'Every system is engineered around your actual team workflows rather than forced into rigid templates.',
  },
  {
    label: 'Connected Ecosystem',
    detail: 'Messengers, AI, CRM, and internal tools work together as one synchronized organism.',
  },
  {
    label: 'Long-Term Partnership',
    detail: 'We stay with your product from initial discovery and launch through continuous scaling.',
  },
];

export const WHY_PRINCIPLES_EN: WhyPrincipleData[] = [
  {
    index: '01',
    title: 'Tailored Engineering',
    description:
      'We study how your team actually operates before writing code—software adapts to your business, not the other way around.',
  },
  {
    index: '02',
    title: 'Outcome-First Focus',
    description:
      'Every technical decision is evaluated by operational clarity, reliability, and measurable business impact.',
  },
  {
    index: '03',
    title: 'Modern Stack',
    description:
      'Battle-tested TypeScript, Node.js, React, official messenger APIs, and tightly guardrailed AI pipelines.',
  },
  {
    index: '04',
    title: 'Scalable Architecture',
    description:
      'Modular services, strict API contracts, and clean data models let your platform grow cleanly under load.',
  },
  {
    index: '05',
    title: 'Direct Communication',
    description:
      'Clear milestones, direct engineer contact on Telegram, regular demos, and honest architectural trade-offs.',
  },
  {
    index: '06',
    title: 'Long-Term Partnership',
    description:
      'Launch is day one—we monitor performance, refine scenarios, and expand integrations as your company scales.',
  },
];

export const FAQ_ITEMS_EN: FaqItemData[] = [
  {
    id: 'timeline',
    question: 'How long does it take to launch a project?',
    answer:
      'A focused Telegram bot, WhatsApp integration, or CRM sync pilot usually launches in 2–4 weeks. Full Mini Apps, AI layers, and custom portals take 4–8 weeks with weekly demos.',
  },
  {
    id: 'stack',
    question: 'Can you integrate with our existing CRM, ERP, or internal tools?',
    answer:
      'Yes. We build custom middleware for amoCRM, Bitrix24, 1C, HubSpot, Notion, PostgreSQL, payment gateways, and any platform exposing REST APIs or webhooks.',
  },
  {
    id: 'ai-accuracy',
    question: 'How do you prevent AI assistants from hallucinating?',
    answer:
      'We ground responses strictly in your verified documentation, enforce structured JSON schemas for actions, apply confidence thresholds, and route edge cases straight to a human operator.',
  },
  {
    id: 'ownership',
    question: 'Who owns the source code and infrastructure?',
    answer:
      'You retain 100% ownership of the repository, infrastructure configuration, and documentation upon handover.',
  },
  {
    id: 'support',
    question: 'Do you provide support after launch?',
    answer:
      'Yes—we include post-launch stabilization, team onboarding, monitoring setup, and flexible ongoing retainers for new features.',
  },
];

export function getSiteContent(lang: AppLang) {
  if (lang === 'en') {
    return {
      navLinks: NAV_LINKS_EN,
      briefServiceOptions: BRIEF_SERVICE_OPTIONS_EN,
      bentoServices: BENTO_SERVICES_EN,
      businessSolutions: BUSINESS_SOLUTIONS_EN,
      connectedSolutions: CONNECTED_SOLUTIONS_EN,
      processStages: PROCESS_STAGES_EN,
      demoProjects: DEMO_PROJECTS_EN,
      aboutPrinciples: ABOUT_PRINCIPLES_EN,
      whyPrinciples: WHY_PRINCIPLES_EN,
      faqItems: FAQ_ITEMS_EN,
    };
  }
  return {
    navLinks: NAV_LINKS,
    briefServiceOptions: BRIEF_SERVICE_OPTIONS,
    bentoServices: BENTO_SERVICES,
    businessSolutions: BUSINESS_SOLUTIONS,
    connectedSolutions: CONNECTED_SOLUTIONS,
    processStages: PROCESS_STAGES,
    demoProjects: DEMO_PROJECTS,
    aboutPrinciples: ABOUT_PRINCIPLES,
    whyPrinciples: WHY_PRINCIPLES,
    faqItems: FAQ_ITEMS,
  };
}
