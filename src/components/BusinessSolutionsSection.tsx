import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';
import { EASE_OUT_EXPO, type ServiceId } from '../data/content';
import { getSiteContent } from '../data/contentEn';
import { useLanguage } from '../i18n/LanguageContext';
import { Link } from '../router/RouterContext';
import { SPRING_INDICATOR } from '../utils/motion';
import { emitNeuralPulse } from './neural/neuralPulseBus';
import { SectionHeading } from './ui/SectionHeading';

interface BusinessSolutionsSectionProps {
  onSelectServiceForContact: (serviceId: ServiceId) => void;
  showPageLink?: boolean;
  headingAs?: 'h1' | 'h2';
}

export function BusinessSolutionsSection({
  onSelectServiceForContact,
  showPageLink = true,
  headingAs = 'h2',
}: BusinessSolutionsSectionProps) {
  const { lang, isEn } = useLanguage();
  const { businessSolutions } = getSiteContent(lang);
  const [activeIndex, setActiveIndex] = useState(0);
  const current = businessSolutions[activeIndex] ?? businessSolutions[0];

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((idx + 1) % businessSolutions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((idx - 1 + businessSolutions.length) % businessSolutions.length);
    }
  };

  return (
    <section
      id="business-solutions"
      aria-label={isEn ? 'Business Solutions' : 'Бизнес-решения'}
      className="relative z-10 border-t border-white/[0.1] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            as={headingAs}
            kicker={isEn ? 'Business Solutions' : 'Бизнес-решения'}
            title={
              isEn
                ? 'Complex processes. Simplified by engineering.'
                : 'Сложные процессы. Упрощены технологиями.'
            }
            description={
              isEn
                ? 'Every system starts with a real operational bottleneck, not generic off-the-shelf software.'
                : 'Каждая система начинается с реального узкого места в работе, а не с шаблонного софта.'
            }
          />

          {showPageLink ? (
            <Link
              to="/solutions"
              className="frosted-pill-dark inline-flex min-h-10 items-center gap-2 self-start whitespace-nowrap rounded-full px-5 text-xs font-medium text-white/85 transition-all hover:text-white lg:self-auto"
            >
              <span>{isEn ? 'All Business Solutions' : 'Все бизнес-решения'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        <div className="relative mt-10">
          {/* Luminous white display backdrop word blurred by the top frosted glass edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none overflow-hidden text-center"
          >
            <span className="block -mb-8 font-[var(--font-display)] text-[clamp(3.2rem,10vw,8.2rem)] font-semibold leading-[0.88] tracking-[-0.045em] text-white/90 sm:-mb-14">
              {isEn ? 'Solutions' : 'Решения'}
            </span>
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-3.5 lg:grid-cols-12">
            {/* Interactive 7-domain frosted obsidian glass row table */}
            <div
              role="tablist"
              aria-label={isEn ? 'Business solution domains' : 'Направления бизнес-решений'}
              className="frosted-obsidian-slab flex flex-col divide-y divide-white/[0.07] overflow-hidden rounded-[22px] lg:col-span-5"
            >
              <div className="flex items-center justify-between px-5 py-3.5">
                <span className="font-[var(--font-mono)] text-[11px] tracking-[0.06em] text-white/45 uppercase">
                  {isEn ? 'Operational Domains' : 'Операционные контуры'}
                </span>
                <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-white/40">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(businessSolutions.length).padStart(2, '0')}
                </span>
              </div>

              {businessSolutions.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    onClick={(e) => {
                      emitNeuralPulse(e.clientX, e.clientY, 0.9);
                      setActiveIndex(idx);
                    }}
                    className={`group relative flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white ${
                      isSelected ? 'text-white' : 'text-[#8E8E96] hover:text-white/90'
                    }`}
                  >
                    {isSelected ? (
                      <motion.span
                        layoutId="solutions-active-row"
                        transition={{ type: 'spring', ...SPRING_INDICATOR }}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 border-l-2 border-white bg-white/[0.06]"
                      />
                    ) : null}

                    <div className="relative z-10 flex items-center gap-3.5">
                      <span
                        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-[var(--font-mono)] text-[10px] tabular-nums transition-colors ${
                          isSelected
                            ? 'border-white/70 bg-white text-black font-semibold'
                            : 'border-white/[0.14] bg-white/[0.04] text-white/55 group-hover:border-white/30 group-hover:text-white/85'
                        }`}
                      >
                        {item.index}
                      </span>
                      <div>
                        <p className="font-[var(--font-display)] text-[15.5px] font-medium tracking-[-0.015em] text-inherit">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-white/40">{item.category}</p>
                      </div>
                    </div>

                    <ArrowRight
                      className={`relative z-10 h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isSelected
                          ? 'translate-x-0.5 text-white'
                          : 'text-white/25 group-hover:translate-x-0.5 group-hover:text-white/70'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {/* Frosted obsidian detail demonstration slab */}
            <div className="lg:col-span-7">
              <div className="frosted-obsidian-slab-active relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] p-6 sm:p-8 lg:p-9">
                <div>
                  {/* Live organic topology SVG with subtle flowing signal pulse */}
                  <div className="border-b border-white/[0.08] pb-6">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 640 116"
                      className="h-24 w-full"
                      fill="none"
                    >
                      <path
                        d="M 32 56 C 130 14, 210 98, 320 56 C 430 14, 510 98, 608 56"
                        stroke="#ffffff"
                        strokeOpacity="0.16"
                        strokeWidth="1"
                      />
                      <path
                        d="M 32 56 C 130 94, 210 18, 320 56 C 430 94, 510 18, 608 56"
                        stroke="#ffffff"
                        strokeOpacity="0.34"
                        strokeWidth="1.15"
                      />
                      <path
                        d="M 32 56 C 130 94, 210 18, 320 56 C 430 94, 510 18, 608 56"
                        stroke="#ffffff"
                        strokeOpacity="0.92"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        className="frosted-signal-flow"
                      />
                      {current.connectedLayers.map((layer, layerIdx) => {
                        const cx = layerIdx === 0 ? 96 : layerIdx === 1 ? 320 : 544;
                        const cy = 56;
                        return (
                          <g key={layer}>
                            <circle
                              cx={cx}
                              cy={cy}
                              r="20"
                              stroke="#ffffff"
                              strokeOpacity="0.18"
                              strokeWidth="0.9"
                            />
                            <circle
                              cx={cx}
                              cy={cy}
                              r="9"
                              fill="#08080b"
                              stroke="#ffffff"
                              strokeOpacity="0.82"
                              strokeWidth="1.2"
                            />
                            <circle cx={cx} cy={cy} r="2.8" fill="#ffffff" />
                            <text
                              x={cx}
                              y={100}
                              textAnchor="middle"
                              fill="#ffffff"
                              fillOpacity="0.82"
                              fontSize="11.5"
                              fontFamily="var(--font-mono)"
                            >
                              {layer}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                      className="mt-6 space-y-5"
                    >
                      <div>
                        <p className="font-[var(--font-mono)] text-xs tabular-nums text-white/50">
                          {current.index} · {current.category}
                        </p>
                        <h3 className="mt-1.5 font-[var(--font-display)] text-2xl font-medium tracking-[-0.02em] text-white sm:text-[28px]">
                          {current.title}
                        </h3>
                      </div>

                      <div className="divide-y divide-white/[0.08] border-t border-white/[0.08]">
                        <div className="flex items-start gap-3.5 py-4">
                          <span aria-hidden="true" className="frosted-check-dot mt-0.5">
                            <Check className="h-3 w-3" />
                          </span>
                          <div>
                            <p className="font-[var(--font-mono)] text-[11px] text-white/45">
                              {isEn ? '01 · Business Challenge' : '01 · Бизнес-задача'}
                            </p>
                            <p className="mt-1 text-[14.5px] leading-relaxed text-[#C2C2CA]">
                              {current.problem}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3.5 py-4">
                          <span aria-hidden="true" className="frosted-check-dot mt-0.5">
                            <Check className="h-3 w-3" />
                          </span>
                          <div>
                            <p className="font-[var(--font-mono)] text-[11px] text-white/45">
                              {isEn ? '02 · Engineering Approach' : '02 · Технологический подход'}
                            </p>
                            <p className="mt-1 text-[14.5px] leading-relaxed text-white/95">
                              {current.approach}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3.5 py-4">
                          <span aria-hidden="true" className="frosted-check-dot mt-0.5">
                            <Check className="h-3 w-3" />
                          </span>
                          <div>
                            <p className="font-[var(--font-mono)] text-[11px] text-white/45">
                              {isEn ? '03 · Operational Impact' : '03 · Операционный эффект'}
                            </p>
                            <p className="mt-1 text-[14.5px] leading-relaxed text-[#9A9AA2]">
                              {current.improvement}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-6">
                  <Link
                    to={`/services/${current.relatedService}`}
                    className="frosted-pill-dark inline-flex min-h-10 items-center gap-2 rounded-full px-5 text-xs font-medium text-white/85 transition-all hover:text-white"
                  >
                    <span>{isEn ? 'Related Service' : 'Связанная услуга'}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  <button
                    type="button"
                    onClick={(e) => {
                      emitNeuralPulse(e.clientX, e.clientY, 1.0);
                      onSelectServiceForContact(current.relatedService);
                    }}
                    className="frosted-pill-white inline-flex min-h-10 items-center gap-2 rounded-full px-6 text-xs font-semibold transition-all"
                  >
                    <span>{isEn ? 'Discuss Workflow' : 'Обсудить процесс'}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
