import { ArrowRight } from 'lucide-react';
import { useRouter } from '../router/RouterContext';
import { OrganicButton } from '../components/ui/OrganicButton';

export function NotFoundPage({ path }: { path: string }) {
  const { navigate } = useRouter();

  return (
    <div className="relative z-10 flex min-h-[65vh] items-center py-24">
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <p className="font-[var(--font-mono)] text-xs text-[#707070]">404 · Страница не найдена</p>
        <h1 className="mt-4 font-[var(--font-display)] text-4xl font-medium tracking-[-0.03em] text-white sm:text-5xl">
          Такого маршрута не существует.
        </h1>
        <p className="mt-4 max-w-[48ch] text-sm leading-relaxed text-[#A0A0A0]">
          По адресу <span className="font-[var(--font-mono)] text-white">{path}</span> нет
          зарегистрированной страницы. Вернитесь на главную ProductFlow.ai или перейдите к услугам.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <OrganicButton variant="primary" onClick={() => navigate('/')}>
            <span>На главную</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </OrganicButton>
          <OrganicButton variant="outline" onClick={() => navigate('/services')}>
            <span>Посмотреть услуги</span>
          </OrganicButton>
        </div>
      </div>
    </div>
  );
}
