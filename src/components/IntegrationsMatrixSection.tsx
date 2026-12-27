import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EASE_OUT_EXPO, type ServiceId } from '../data/content';
import {
  INTEGRATION_CATEGORIES,
  INTEGRATIONS_LIST,
  type IntegrationCategory,
} from '../data/integrationsData';
import { useLanguage } from '../i18n/LanguageContext';
import { NeuralReveal } from './neural/NeuralReveal';
import { emitNeuralPulse } from './neural/neuralPulseBus';
import { OrganicButton } from './ui/OrganicButton';
import { SectionHeading } from './ui/SectionHeading';

interface IntegrationsMatrixSectionProps {
  onSelectIntegrationForContact: (serviceId: ServiceId, prefillNote: string) => void;
}

export function IntegrationsMatrixSection({
  onSelectIntegrationForContact,
}: IntegrationsMatrixSectionProps) {
  const { lang, isEn } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<IntegrationCategory>('all');
  const [selectedId, setSelectedId] = useState<string>(INTEGRATIONS_LIST[0].id);

  const visibleItems = useMemo(() => {
    if (activeCategory === 'all') return INTEGRATIONS_LIST;
    return INTEGRATIONS_LIST.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const activeIntegration =
    visibleItems.find((item) => item.id === selectedId) ?? visibleItems[0] ?? INTEGRATIONS_LIST[0];

  const handleConnectClick = (clientX: number, clientY: number) => {
    emitNeuralPulse(clientX, clientY, 1.25);
    const note = isEn
      ? `Integration request: ${activeIntegration.name} — ${activeIntegration.scenarioTitle.en}. Target links: ${activeIntegration.syncedWith.join(', ')}.`
      : `Запрос на интеграцию: ${activeIntegration.name} — ${activeIntegration.scenarioTitle.ru}. Связка: ${activeIntegration.syncedWith.join(', ')}.`;
    onSelectIntegrationForContact(activeIntegration.relatedService, note);
  };

  return (
    <section
      id="integrations-matrix"
      aria-label={isEn ? 'Integrations & Tech Stack' : 'Матрица интеграций и стека'}
      className="relative z-10 border-t border-white/[0.1] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-lg">
            <SectionHeading
              kicker={isEn ? 'Ecosystem & Stack' : 'Стек и интеграции'}
              title={isEn ? 'Connected to your tools.' : 'Связываем ваши сервисы.'}
              description={
                isEn
                  ? 'Select any platform below to inspect a real production automation scenario, trigger flow, and typical launch window.'
                  : 'Нажмите на любую систему, чтобы увидеть реальный сценарий связки, триггер и ориентировочный срок запуска.'
              }
            />
          </div>

          {/* Functional category filter bar */}
          <div
            role="tablist"
            aria-label={isEn ? 'Filter integrations by category' : 'Фильтр интеграций по категориям'}
            className="inline-flex shrink-0 flex-wrap gap-1 rounded-2xl border border-white/[0.12] bg-black/70 p-1.5 backdrop-blur-md lg:flex-nowrap"
          >
            {INTEGRATION_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={(e) => {
                    emitNeuralPulse(e.clientX, e.clientY, 0.85);
                    setActiveCategory(cat.id);
                    const firstInCat =
                      cat.id === 'all'
                        ? INTEGRATIONS_LIST[0]
                        : INTEGRATIONS_LIST.find((i) => i.category === cat.id);
                    if (firstInCat) setSelectedId(firstInCat.id);
                  }}
                  className={`min-h-9 whitespace-nowrap rounded-xl px-3 text-xs font-medium transition-colors duration-150 ${
                    active
                      ? 'bg-white text-black'
                      : 'text-white/70 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {cat.label[lang]}
                </button>
              );
            })}
          </div>
        </div>

        <NeuralReveal delay={0.08} className="mt-10">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
            {/* Left: Interactive Integrations Matrix */}
            <div className="grid content-start grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
              {visibleItems.map((item) => {
                const isSelected = activeIntegration.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={(e) => {
                      emitNeuralPulse(e.clientX, e.clientY, 0.95);
                      setSelectedId(item.id);
                    }}
                    className={`group flex flex-col justify-between rounded-[18px] p-5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      isSelected
                        ? 'frosted-obsidian-slab-active'
                        : 'frosted-obsidian-slab hover:border-white/[0.24]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-[var(--font-mono)] text-[11px] text-white/45">
                          {item.categoryLabel[lang]}
                        </span>
                        <span className="font-[var(--font-mono)] text-[11px] text-white/50 tabular-nums">
                          {item.launchTime[lang]}
                        </span>
                      </div>
                      <h3 className="mt-2 font-[var(--font-display)] text-[17px] font-medium tracking-[-0.02em] text-white">
                        {item.name}
                      </h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[#9A9AA2]">
                        {item.tagline[lang]}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right: Selected Integration Scenario Inspector */}
            <div className="lg:sticky lg:top-24 lg:col-span-5">
              <motion.div
                key={`${activeIntegration.id}-${lang}`}
                data-testid="integration-detail-panel"
                initial={{ opacity: 0.72, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className="frosted-obsidian-slab-active flex flex-col justify-between rounded-[22px] p-6 sm:p-7"
              >
                <div>
                  <p className="font-[var(--font-mono)] text-[11px] text-white/50">
                    <span>{activeIntegration.name}</span>
                    <span aria-hidden="true" className="mx-2 text-white/25">
                      ·
                    </span>
                    <span className="tabular-nums">{activeIntegration.launchTime[lang]}</span>
                  </p>

                    <h3 className="mt-3 font-[var(--font-display)] text-[22px] font-medium leading-snug tracking-[-0.025em] text-white">
                      {activeIntegration.scenarioTitle[lang]}
                    </h3>

                    <p className="mt-3 text-[14px] leading-[1.68] text-[#A0A0A0]">
                      {activeIntegration.scenarioDescription[lang]}
                    </p>

                    <div className="mt-6 space-y-4 border-t border-white/[0.08] pt-5">
                      <div>
                        <p className="font-[var(--font-mono)] text-[11px] text-white/45">
                          {isEn ? '01 · Trigger Event' : '01 · Триггер'}
                        </p>
                        <p className="mt-1 text-sm text-white/90">{activeIntegration.trigger[lang]}</p>
                      </div>

                      <div>
                        <p className="font-[var(--font-mono)] text-[11px] text-white/45">
                          {isEn ? '02 · Automated Execution' : '02 · Автоматическое действие'}
                        </p>
                        <p className="mt-1 text-sm text-white/90">{activeIntegration.action[lang]}</p>
                      </div>

                      <div>
                        <p className="font-[var(--font-mono)] text-[11px] text-white/45">
                          {isEn ? '03 · Typical Connected Stack' : '03 · Частые связки'}
                        </p>
                        <ul className="mt-2.5 grid grid-cols-2 gap-2">
                          {activeIntegration.syncedWith.map((sys) => (
                            <li key={sys} className="flex items-center gap-2 text-xs text-white/85">
                              <span aria-hidden="true" className="frosted-check-dot">
                                <Check className="h-3 w-3" />
                              </span>
                              <span className="font-[var(--font-mono)] text-[11.5px]">{sys}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="mt-7 border-t border-white/[0.08] pt-5">
                    <OrganicButton
                      variant="primary"
                      onClick={(e) => handleConnectClick(e.clientX, e.clientY)}
                    >
                      <span>{isEn ? 'Connect This Stack' : 'Подключить эту связку'}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </OrganicButton>
                  </div>
                </motion.div>
            </div>
          </div>
        </NeuralReveal>
      </div>
    </section>
  );
}
