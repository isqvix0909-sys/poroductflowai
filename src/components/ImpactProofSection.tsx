import { CLIENT_OUTCOMES, IMPACT_METRICS } from '../data/impactProofData';
import { useLanguage } from '../i18n/LanguageContext';
import { NeuralReveal } from './neural/NeuralReveal';
import { SectionHeading } from './ui/SectionHeading';

export function ImpactProofSection() {
  const { lang, isEn } = useLanguage();

  return (
    <section
      id="results"
      aria-label={isEn ? 'Measurable Results & Client Outcomes' : 'Измеримые результаты внедрений'}
      className="relative z-10 border-t border-white/[0.1] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <SectionHeading
          kicker={isEn ? 'Measured Outcomes' : 'Измеримый эффект'}
          title={isEn ? 'Numbers that show up in operations.' : 'Результаты в цифрах.'}
          description={
            isEn
              ? 'Concrete operational shifts observed across automated sales funnels, AI support layers, and CRM synchronization deployments.'
              : 'Показатели до и после внедрения автоматизации продаж, AI-поддержки и синхронизации внутренних операций.'
          }
        />

        {/* 4-column full-width KPI proof strip */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {IMPACT_METRICS.map((metric, idx) => (
            <NeuralReveal key={metric.id} delay={idx * 0.05}>
              <div className="frosted-obsidian-slab flex h-full flex-col justify-between rounded-[20px] p-6">
                <div>
                  <p className="font-[var(--font-display)] text-[clamp(2rem,3vw,2.65rem)] font-medium leading-none tracking-[-0.035em] text-white tabular-nums">
                    {metric.value}
                  </p>
                  <p className="mt-2 font-[var(--font-mono)] text-[11px] text-white/55">
                    {metric.unit[lang]}
                  </p>
                </div>
                <div className="mt-5 border-t border-white/[0.08] pt-4">
                  <h3 className="text-sm font-medium text-white">{metric.label[lang]}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA2]">
                    {metric.context[lang]}
                  </p>
                </div>
              </div>
            </NeuralReveal>
          ))}
        </div>

        {/* 3 Attributable Client Outcomes (Before -> Change -> Outcome) */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {CLIENT_OUTCOMES.map((item, idx) => (
            <NeuralReveal key={item.id} delay={0.12 + idx * 0.06}>
              <article className="frosted-obsidian-slab flex h-full flex-col justify-between rounded-[22px] p-6 sm:p-7">
                <div>
                  <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                    <span className="font-[var(--font-mono)] text-xs text-white/45">
                      {item.index} · {item.company[lang]}
                    </span>
                    <span className="font-[var(--font-mono)] text-[11px] text-white/85 tabular-nums">
                      {item.highlightMetric[lang]}
                    </span>
                  </div>

                  <dl className="mt-5 space-y-4 text-[13.5px] leading-[1.62]">
                    <div>
                      <dt className="font-[var(--font-mono)] text-[11px] text-[#707070]">
                        {isEn ? 'Before' : 'Было'}
                      </dt>
                      <dd className="mt-1 text-[#9A9AA2]">{item.before[lang]}</dd>
                    </div>
                    <div>
                      <dt className="font-[var(--font-mono)] text-[11px] text-[#707070]">
                        {isEn ? 'Implemented' : 'Внедрили'}
                      </dt>
                      <dd className="mt-1 text-white/85">{item.change[lang]}</dd>
                    </div>
                    <div>
                      <dt className="font-[var(--font-mono)] text-[11px] text-white/60">
                        {isEn ? 'Outcome' : 'Результат'}
                      </dt>
                      <dd className="mt-1 font-medium text-white">{item.outcome[lang]}</dd>
                    </div>
                  </dl>
                </div>

                <footer className="mt-6 border-t border-white/[0.08] pt-4 text-xs">
                  <p className="font-medium text-white">{item.author[lang]}</p>
                  <p className="mt-0.5 text-[#8A8A92]">
                    {item.role[lang]} · {item.company[lang]}
                  </p>
                </footer>
              </article>
            </NeuralReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
