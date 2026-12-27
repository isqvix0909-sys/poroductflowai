import { Check } from 'lucide-react';
import { getSiteContent } from '../data/contentEn';
import { useLanguage } from '../i18n/LanguageContext';
import { NeuralReveal } from './neural/NeuralReveal';
import { SectionHeading } from './ui/SectionHeading';

export function WhyProductFlowSection() {
  const { lang, isEn } = useLanguage();
  const { whyPrinciples } = getSiteContent(lang);

  return (
    <section
      id="why-productflow"
      aria-label={isEn ? 'Why ProductFlow' : 'Почему ProductFlow'}
      className="relative z-10 border-t border-white/[0.1] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              kicker={isEn ? 'Why ProductFlow' : 'Почему ProductFlow'}
              title={isEn ? 'Engineering with purpose.' : 'Технологии со смыслом.'}
              description={
                isEn
                  ? 'Software systems engineered with rigor and fitted precisely to how your company operates.'
                  : 'Программные системы, созданные с инженерной дисциплиной и точным попаданием в реальные процессы компании.'
              }
            />
          </div>

          <NeuralReveal className="lg:col-span-8">
            <div className="frosted-obsidian-slab overflow-hidden rounded-[22px]">
              <div className="grid grid-cols-1 divide-y divide-white/[0.08] sm:grid-cols-2 sm:divide-y-0">
                {whyPrinciples.map((principle, idx) => (
                  <article
                    key={principle.index}
                    className={`group p-6 transition-colors duration-250 hover:bg-white/[0.03] sm:p-7 ${
                      idx % 2 === 1 ? 'sm:border-l sm:border-white/[0.08]' : ''
                    } ${idx >= 2 ? 'sm:border-t sm:border-white/[0.08]' : ''}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span aria-hidden="true" className="frosted-check-dot">
                        <Check className="h-3 w-3" />
                      </span>
                      <p className="font-[var(--font-mono)] text-[11px] tabular-nums text-white/45">
                        {principle.index}
                      </p>
                    </div>
                    <h3 className="mt-3.5 font-[var(--font-display)] text-[17.5px] font-medium tracking-[-0.015em] text-white">
                      {principle.title}
                    </h3>
                    <p className="mt-2.5 text-[13.5px] leading-[1.68] text-[#9A9AA2] transition-colors group-hover:text-white/75">
                      {principle.description}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </NeuralReveal>
        </div>
      </div>
    </section>
  );
}
