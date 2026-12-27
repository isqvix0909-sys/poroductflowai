import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { EASE_OUT_EXPO } from '../data/content';
import { getSiteContent } from '../data/contentEn';
import { useLanguage } from '../i18n/LanguageContext';
import { SectionHeading } from './ui/SectionHeading';

export function FaqSection() {
  const { lang, isEn } = useLanguage();
  const { faqItems } = getSiteContent(lang);
  const [openId, setOpenId] = useState<string | null>(faqItems[0]?.id ?? null);

  return (
    <section
      id="faq"
      aria-label={isEn ? 'Frequently Asked Questions' : 'Частые вопросы'}
      className="relative z-10 border-t border-white/[0.1] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              kicker={isEn ? 'FAQ' : 'Вопросы и ответы'}
              title={isEn ? 'Clear answers before we begin.' : 'Ясные ответы до старта работы.'}
              description={
                isEn
                  ? 'Practical details on project scope, integrations, timelines, and how we partner.'
                  : 'Практические детали об объёме работ, интеграциях, сроках и формате нашего партнёрства.'
              }
            />
          </div>

          <div className="frosted-obsidian-slab divide-y divide-white/[0.08] overflow-hidden rounded-[22px] lg:col-span-8">
            {faqItems.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `${item.id}-panel`;
              return (
                <div
                  key={item.id}
                  className={`transition-colors duration-200 ${
                    isOpen ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
                    className="group flex w-full items-center justify-between gap-6 px-6 py-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white sm:px-7"
                  >
                    <span className="font-[var(--font-display)] text-[16.5px] font-medium leading-snug tracking-[-0.015em] text-white transition-colors group-hover:text-white/90">
                      {item.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-250 ${
                        isOpen
                          ? 'frosted-pill-white'
                          : 'frosted-pill-dark text-white/75 group-hover:text-white'
                      }`}
                    >
                      <Plus
                        className={`h-3.5 w-3.5 transition-transform duration-250 ${
                          isOpen ? 'rotate-45' : ''
                        }`}
                      />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        id={panelId}
                        key="answer"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[64ch] px-6 pb-6 text-[14.5px] leading-[1.7] text-[#9A9AA2] sm:px-7">
                          {item.answer}
                        </p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
