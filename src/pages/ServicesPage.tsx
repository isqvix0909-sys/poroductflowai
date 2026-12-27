import { ArrowRight } from 'lucide-react';
import { BENTO_SERVICES, type ServiceId } from '../data/content';
import { Link, useRouter } from '../router/RouterContext';
import { NeuralReveal } from '../components/neural/NeuralReveal';
import { OrganicButton } from '../components/ui/OrganicButton';
import { OrganicServiceVisual } from '../components/ui/OrganicServiceVisual';
import { SectionHeading } from '../components/ui/SectionHeading';

interface ServicesPageProps {
  onSelectServiceForProject: (serviceId: ServiceId) => void;
}

export function ServicesPage({ onSelectServiceForProject }: ServicesPageProps) {
  const { navigate } = useRouter();

  return (
    <div className="relative z-10 py-20 lg:py-28">
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="max-w-3xl">
          <SectionHeading
            as="h1"
            kicker="Услуги"
            title="Цифровые системы, созданные под реальные операции."
            description="От автоматизации мессенджеров до AI-ассистентов, внутренних платформ и API-мостов — каждое решение проектируется под ваши процессы."
          />
        </div>

        <div className="mt-16 space-y-6">
          {BENTO_SERVICES.map((service) => (
            <NeuralReveal key={service.id}>
              <article className="group grid grid-cols-1 gap-8 rounded-[24px] border border-white/[0.16] bg-black/92 p-6 transition-colors duration-250 hover:border-white/[0.45] sm:p-8 lg:grid-cols-12 lg:items-center">
                <div className="flex items-start gap-6 lg:col-span-5">
                  <OrganicServiceVisual
                    type={service.visualType}
                    offsetX={0}
                    offsetY={0}
                    hovered={false}
                  />
                  <div>
                    <p className="font-[var(--font-mono)] text-xs tabular-nums text-[#707070]">
                      {service.index}
                    </p>
                    <h2 className="mt-1 font-[var(--font-display)] text-2xl font-medium tracking-[-0.02em] text-white">
                      {service.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#A0A0A0]">
                      {service.fullSummary}
                    </p>
                  </div>
                </div>

                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-5">
                  {service.capabilities.map((cap) => (
                    <li
                      key={cap}
                      className="flex items-start gap-2.5 rounded-xl border border-white/[0.1] bg-[#050505] px-3.5 py-2.5 text-xs leading-relaxed text-white/85"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/65"
                      />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-3 lg:col-span-2 lg:flex-col lg:items-end">
                  <Link
                    to={`/services/${service.slug}`}
                    className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap text-sm font-medium text-white transition-opacity hover:opacity-80"
                  >
                    <span>Подробнее об услуге</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectServiceForProject(service.id);
                      navigate('/contact');
                    }}
                    className="inline-flex min-h-9 items-center text-xs text-[#A0A0A0] transition-colors hover:text-white"
                  >
                    Запросить оценку
                  </button>
                </div>
              </article>
            </NeuralReveal>
          ))}
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-6 rounded-[22px] border border-white/[0.16] bg-[#050505]/95 p-8">
          <div>
            <h2 className="font-[var(--font-display)] text-2xl font-medium text-white">
              Нужно объединить несколько направлений в единую систему?
            </h2>
            <p className="mt-2 text-sm text-[#A0A0A0]">
              Посмотрите на интерактивной схеме, как мессенджеры, AI-обработка и бэкенд-интеграции
              работают в связке.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <OrganicButton variant="outline" onClick={() => navigate('/workflow')}>
              <span>Интерактивная схема</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </OrganicButton>
            <OrganicButton variant="primary" onClick={() => navigate('/contact')}>
              <span>Начать проект</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </OrganicButton>
          </div>
        </div>
      </div>
    </div>
  );
}
