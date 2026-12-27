import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { EASE_OUT_EXPO } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';
import { SplitReveal } from './SplitReveal';
import { OrganicButton } from './ui/OrganicButton';

interface HeroProps {
  onExploreSolutions: () => void;
  onStartProject: () => void;
}

export function Hero({ onExploreSolutions, onStartProject }: HeroProps) {
  const { lang, isEn } = useLanguage();

  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100vh-72px)] items-center overflow-x-clip py-20 lg:py-28"
    >
      <div className="relative z-10 mx-auto w-full max-w-[1240px] px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
              className="inline-flex items-center gap-3 text-xs font-medium tracking-[0.06em] text-[#A0A0A0]"
            >
              <span aria-hidden="true" className="h-px w-6 bg-white/45" />
              <span>
                {isEn ? 'Business Technology Partner' : 'Технологический партнёр для бизнеса'}
              </span>
            </motion.div>

            <h1 className="mt-7 font-[var(--font-display)] text-[clamp(2.45rem,5.0vw,4.45rem)] font-medium leading-[1.05] tracking-[-0.035em] text-white">
              <SplitReveal
                key={lang}
                mode="mount"
                delay={0.08}
                stagger={0.07}
                lineClassName="block"
                lines={
                  isEn
                    ? [
                        'Technology moves.',
                        [
                          { text: 'Business' },
                          { text: 'grows.', className: 'text-[#A0A0A0]' },
                        ],
                      ]
                    : [
                        'Технологии движутся.',
                        [
                          { text: 'Бизнес' },
                          { text: 'растёт.', className: 'text-[#A0A0A0]' },
                        ],
                      ]
                }
              />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.24, ease: EASE_OUT_EXPO }}
              className="mt-3 font-[var(--font-display)] text-[clamp(2.15rem,4.1vw,3.65rem)] font-light italic leading-[1.06] tracking-[-0.03em] text-white/75"
            >
              ProductFlow.ai
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.34, ease: EASE_OUT_EXPO }}
              className="mt-7 max-w-[48ch] text-[16px] leading-[1.68] text-white/75 [text-shadow:0_2px_18px_rgba(0,0,0,0.95)] sm:text-[17px]"
            >
              {isEn
                ? 'Your technology partner for intelligent business automation, AI solutions, and custom software engineering.'
                : 'Ваш технологический партнёр в интеллектуальной автоматизации бизнеса, AI-решениях и заказной разработке программного обеспечения.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.44, ease: EASE_OUT_EXPO }}
              className="mt-10 flex flex-wrap items-center gap-6"
            >
              <OrganicButton variant="primary" onClick={onExploreSolutions} pulseStrength={1.2}>
                <span>{isEn ? 'Explore Solutions' : 'Изучить решения'}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </OrganicButton>

              <OrganicButton variant="ghost" onClick={onStartProject} pulseStrength={0.9}>
                <span>{isEn ? 'Start Project' : 'Начать проект'}</span>
              </OrganicButton>
            </motion.div>
          </div>

          {/* Right side intentionally remains open so the live WebGL organic organism extends outside the viewport */}
          <div className="hidden lg:col-span-5 lg:block" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
