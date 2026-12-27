import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, X } from 'lucide-react';
import { useState } from 'react';
import type { ServiceId } from '../data/content';
import { getSiteContent } from '../data/contentEn';
import { useLanguage } from '../i18n/LanguageContext';
import { Link } from '../router/RouterContext';
import { SPRING_DRAWER } from '../utils/motion';
import { ServiceCard } from './ServiceCard';
import { OrganicButton } from './ui/OrganicButton';
import { SectionHeading } from './ui/SectionHeading';

interface BentoGridProps {
  onSelectServiceForContact: (serviceId: ServiceId) => void;
  onExploreAllServices: () => void;
}

export function BentoGrid({
  onSelectServiceForContact,
  onExploreAllServices,
}: BentoGridProps) {
  const { lang, isEn } = useLanguage();
  const { bentoServices } = getSiteContent(lang);
  const [selectedId, setSelectedId] = useState<ServiceId | null>(null);
  const selectedService = bentoServices.find((item) => item.id === selectedId) ?? null;

  return (
    <section
      id="services"
      aria-label={isEn ? 'Services' : 'Услуги'}
      className="relative z-10 border-t border-white/[0.1] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            kicker={isEn ? 'Our Services' : 'Наши услуги'}
            title={isEn ? 'Technology that connects everything.' : 'Технологии, которые связывают всё.'}
            description={
              isEn
                ? 'Six core engineering practices tailored to how your business communicates, processes data, and operates.'
                : 'Шесть ключевых инженерных направлений, адаптированных под то, как ваш бизнес общается, обрабатывает данные и работает.'
            }
          />
          <div className="shrink-0">
            <OrganicButton variant="ghost" onClick={onExploreAllServices} pulseStrength={0.85}>
              <span>{isEn ? 'All Services' : 'Все услуги'}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </OrganicButton>
          </div>
        </div>

        <div className="relative mt-10">
          {/* Luminous white display word peeking behind the frosted top glass edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none overflow-hidden text-center"
          >
            <span className="block -mb-8 font-[var(--font-display)] text-[clamp(3.4rem,10.5vw,8.4rem)] font-semibold leading-[0.88] tracking-[-0.045em] text-white/90 sm:-mb-14">
              {isEn ? 'Services' : 'Услуги'}
            </span>
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {bentoServices.map((service, index) => (
              <ServiceCard
                key={service.id}
                service={service}
                index={index}
                isSelected={selectedId === service.id}
                onSelect={() =>
                  setSelectedId((prev) => (prev === service.id ? null : service.id))
                }
              />
            ))}
          </div>
        </div>

        <AnimatePresence initial={false}>
          {selectedService ? (
            <motion.div
              key={selectedService.id}
              id="service-detail-panel"
              data-testid="service-detail-panel"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: 'spring', ...SPRING_DRAWER }}
              className="frosted-obsidian-slab-active relative z-10 mt-5 overflow-hidden rounded-[22px] p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
                <div>
                  <p className="font-[var(--font-mono)] text-xs tabular-nums text-white/50">
                    {selectedService.index} · {isEn ? 'Core Capabilities' : 'Возможности направления'}
                  </p>
                  <h3 className="mt-2 font-[var(--font-display)] text-2xl font-medium tracking-tight text-white">
                    {selectedService.title}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label={
                    isEn
                      ? `Close details: ${selectedService.title}`
                      : `Закрыть подробности: ${selectedService.title}`
                  }
                  onClick={() => setSelectedId(null)}
                  className="frosted-pill-dark inline-flex h-10 w-10 items-center justify-center rounded-full text-white/70 transition-colors hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="text-[15px] leading-relaxed text-white/85">
                    {selectedService.fullSummary}
                  </p>
                  <p className="mt-4 text-xs text-[#8E8E96]">
                    <span className="text-white/90">{isEn ? 'Ideal for:' : 'Кому подходит:'}</span>{' '}
                    {selectedService.idealFor}
                  </p>
                </div>

                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
                  {selectedService.capabilities.map((cap) => (
                    <li
                      key={cap}
                      className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 py-3 text-sm text-[#C4C4CC]"
                    >
                      <span aria-hidden="true" className="frosted-check-dot mt-0.5">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                <Link
                  to={`/services/${selectedService.slug}`}
                  className="frosted-pill-dark inline-flex min-h-10 items-center gap-2 rounded-full px-5 text-xs font-medium text-white/85 transition-all hover:text-white"
                >
                  <span>{isEn ? 'Service Details' : 'Страница услуги'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={() => onSelectServiceForContact(selectedService.id)}
                  className="frosted-pill-white inline-flex min-h-10 items-center gap-2 rounded-full px-6 text-xs font-semibold transition-all"
                >
                  <span>{isEn ? 'Discuss Solution' : 'Обсудить решение'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  );
}
