import { getDemoProjectBySlug, getServiceBySlug, type DemoProjectData, type ServiceCardData } from '../data/content';

export type ResolvedRoute =
  | { kind: 'home' }
  | { kind: 'services' }
  | { kind: 'service-detail'; service: ServiceCardData }
  | { kind: 'solutions' }
  | { kind: 'workflow' }
  | { kind: 'projects' }
  | { kind: 'project-detail'; project: DemoProjectData }
  | { kind: 'about' }
  | { kind: 'contact' }
  | { kind: 'privacy' }
  | { kind: 'not-found'; path: string };

export interface RouteMeta {
  title: string;
  description: string;
  canonicalPath: string;
}

export function normalizePathname(rawPath: string): string {
  const withoutQuery = rawPath.split('?')[0]?.split('#')[0] ?? '/';
  if (!withoutQuery || withoutQuery === '/') return '/';
  const cleaned = withoutQuery.replace(/\/+$/, '');
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export function resolveRoute(rawPath: string): ResolvedRoute {
  const path = normalizePathname(rawPath);

  if (path === '/') return { kind: 'home' };
  if (path === '/services') return { kind: 'services' };
  if (path === '/solutions') return { kind: 'solutions' };
  if (path === '/workflow') return { kind: 'workflow' };
  if (path === '/projects') return { kind: 'projects' };
  if (path === '/about') return { kind: 'about' };
  if (path === '/contact') return { kind: 'contact' };
  if (path === '/privacy') return { kind: 'privacy' };

  if (path.startsWith('/services/')) {
    const slug = path.slice('/services/'.length);
    const service = getServiceBySlug(slug);
    if (service) return { kind: 'service-detail', service };
  }

  if (path.startsWith('/projects/')) {
    const slug = path.slice('/projects/'.length);
    const project = getDemoProjectBySlug(slug);
    if (project) return { kind: 'project-detail', project };
  }

  return { kind: 'not-found', path };
}

export function getRouteMeta(route: ResolvedRoute): RouteMeta {
  switch (route.kind) {
    case 'home':
      return {
        title: 'ProductFlow.ai — Автоматизация бизнеса, AI-решения и заказная разработка',
        description:
          'ProductFlow.ai — технологический партнёр по разработке Telegram-ботов и Mini Apps, автоматизации WhatsApp, AI-ассистентов, бизнес-процессов и заказного ПО.',
        canonicalPath: '/',
      };
    case 'services':
      return {
        title: 'Услуги — ProductFlow.ai',
        description:
          'Направления ProductFlow.ai: разработка в Telegram, автоматизация WhatsApp, AI-решения, автоматизация бизнеса, заказное ПО и API/CRM-интеграции.',
        canonicalPath: '/services',
      };
    case 'service-detail':
      return {
        title: `${route.service.title} — ProductFlow.ai`,
        description: route.service.fullSummary,
        canonicalPath: `/services/${route.service.slug}`,
      };
    case 'solutions':
      return {
        title: 'Бизнес-решения — ProductFlow.ai',
        description:
          'Как ProductFlow.ai устраняет узкие места в коммуникациях, продажах, заказах, поддержке, обработке данных, внутренних процессах и интеграциях.',
        canonicalPath: '/solutions',
      };
    case 'workflow':
      return {
        title: 'Интерактивная архитектура процессов — ProductFlow.ai',
        description:
          'Посмотрите, как клиентские каналы, обработка данных, автоматизация, интеграции и умные сценарии объединяются в единую цифровую систему.',
        canonicalPath: '/workflow',
      };
    case 'projects':
      return {
        title: 'Демо-проекты и архитектуры — ProductFlow.ai',
        description:
          'Демонстрационные архитектуры ProductFlow.ai: коммерция в Telegram, омниканальная AI-поддержка и хаб синхронизации CRM.',
        canonicalPath: '/projects',
      };
    case 'project-detail':
      return {
        title: `${route.project.name} (Демо) — ProductFlow.ai`,
        description: route.project.brief,
        canonicalPath: `/projects/${route.project.slug}`,
      };
    case 'about':
      return {
        title: 'О ProductFlow.ai — Технологический партнёр для бизнеса',
        description:
          'Узнайте о подходе ProductFlow.ai к проектированию архитектуры, заказной разработке ПО и долгосрочному технологическому партнёрству.',
        canonicalPath: '/about',
      };
    case 'contact':
      return {
        title: 'Начать проект — Контакты ProductFlow.ai',
        description:
          'Расскажите о вашем бизнесе и процессе, который хотите улучшить. Отправьте структурированную заявку или напишите напрямую в @Productflowai в Telegram.',
        canonicalPath: '/contact',
      };
    case 'privacy':
      return {
        title: 'Политика конфиденциальности — ProductFlow.ai',
        description:
          'Как ProductFlow.ai обрабатывает проектные заявки, данные контактной формы и конфиденциальность посетителей.',
        canonicalPath: '/privacy',
      };
    case 'not-found':
      return {
        title: 'Страница не найдена — ProductFlow.ai',
        description: 'Запрошенная страница ProductFlow.ai не найдена.',
        canonicalPath: route.path,
      };
  }
}
