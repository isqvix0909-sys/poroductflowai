import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BENTO_SERVICES, type ServiceCardData, type ServiceId } from '../data/content';
import { Link, useRouter } from '../router/RouterContext';
import { OrganicButton } from '../components/ui/OrganicButton';
import { OrganicServiceVisual } from '../components/ui/OrganicServiceVisual';

interface ServiceDetailPageProps {
  service: ServiceCardData;
  onSelectServiceForProject: (serviceId: ServiceId) => void;
}

export function ServiceDetailPage({
  service,
  onSelectServiceForProject,
}: ServiceDetailPageProps) {
  const { navigate } = useRouter();
  const siblingServices = BENTO_SERVICES.filter((item) => item.id !== service.id);

  return (
    <div className="relative z-10 py-16 lg:py-24">
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A0A0A0] transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Назад к услугам</span>
        </Link>

        {/* Service Hero */}
        <div className="mt-8 grid grid-cols-1 items-center gap-10 rounded-[26px] border border-white/[0.18] bg-black/92 p-7 sm:p-10 lg:grid-cols-12 lg:p-12">
          <div className="lg:col-span-8">
            <p className="font-[var(--font-mono)] text-xs tabular-nums text-[#A0A0A0]">
              Услуга {service.index} · ProductFlow.ai
            </p>
            <h1 className="mt-3 font-[var(--font-display)] text-[clamp(2.2rem,4.4vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.03em] text-white">
              {service.title}
            </h1>
            <p className="mt-5 max-w-[58ch] text-[16px] leading-[1.7] text-[#A0A0A0]">
              {service.fullSummary}
            </p>
            <p className="mt-5 text-xs text-white/80">
              <span className="text-[#707070]">Кому подходит:</span> {service.idealFor}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <OrganicButton
                variant="primary"
                onClick={() => {
                  onSelectServiceForProject(service.id);
                  navigate('/contact');
                }}
              >
                <span>Запустить: {service.shortTitle}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </OrganicButton>

              <Link
                to={`/projects/${service.relatedDemoSlug}`}
                className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white"
              >
                <span>Связанный демо-проект</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-center rounded-2xl border border-white/[0.12] bg-[#050505] p-10 lg:col-span-4">
            <div className="scale-150">
              <OrganicServiceVisual
                type={service.visualType}
                offsetX={0.2}
                offsetY={-0.15}
                hovered
              />
            </div>
          </div>
        </div>

        {/* Capabilities & Deliverables */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-[22px] border border-white/[0.16] bg-black/92 p-7 lg:col-span-7">
            <p className="font-[var(--font-mono)] text-xs text-[#707070]">01 · Возможности</p>
            <h2 className="mt-2 font-[var(--font-display)] text-2xl font-medium text-white">
              Что мы разрабатываем
            </h2>
            <ul className="mt-6 space-y-3.5">
              {service.capabilities.map((cap) => (
                <li
                  key={cap}
                  className="flex items-start gap-3 border-b border-white/[0.08] pb-3.5 text-[15px] leading-relaxed text-white/90 last:border-b-0 last:pb-0"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/80"
                  />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[22px] border border-white/[0.16] bg-[#050505]/95 p-7 lg:col-span-5">
            <p className="font-[var(--font-mono)] text-xs text-[#707070]">02 · Результаты</p>
            <h2 className="mt-2 font-[var(--font-display)] text-2xl font-medium text-white">
              Что получает ваша команда
            </h2>
            <ul className="mt-6 space-y-3.5">
              {service.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#A0A0A0]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/55"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* System Architecture Flow */}
        <div className="mt-12 rounded-[22px] border border-white/[0.16] bg-black/92 p-7 sm:p-9">
          <p className="font-[var(--font-mono)] text-xs text-[#707070]">03 · Архитектура</p>
          <h2 className="mt-2 font-[var(--font-display)] text-2xl font-medium text-white">
            Как решение встраивается в ваш бизнес
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {service.architectureSteps.map((arch, idx) => (
              <div
                key={arch.step}
                className="border-t border-white/[0.2] pt-5"
              >
                <p className="font-[var(--font-mono)] text-xs tabular-nums text-[#707070]">
                  0{idx + 1}
                </p>
                <h3 className="mt-2 font-[var(--font-display)] text-lg font-medium text-white">
                  {arch.step}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A0A0A0]">{arch.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Other Services Navigation */}
        <div className="mt-16 border-t border-white/[0.12] pt-10">
          <p className="text-xs font-medium text-[#707070]">Другие направления</p>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {siblingServices.map((item) => (
              <Link
                key={item.id}
                to={`/services/${item.slug}`}
                className="group rounded-xl border border-white/[0.12] bg-black/85 px-4 py-4 transition-colors hover:border-white/45"
              >
                <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-[#707070]">
                  {item.index}
                </span>
                <p className="mt-1.5 font-[var(--font-display)] text-sm font-medium text-white/90 group-hover:text-white">
                  {item.title}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
