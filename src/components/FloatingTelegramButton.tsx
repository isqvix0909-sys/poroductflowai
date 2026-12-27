import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Send, X } from 'lucide-react';
import { useState } from 'react';
import { EASE_OUT_EXPO, TELEGRAM_BASE_URL, TELEGRAM_HANDLE } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';
import { emitNeuralPulse } from './neural/neuralPulseBus';

interface FloatingTelegramButtonProps {
  onBookCallSlot: () => void;
}

export function FloatingTelegramButton({ onBookCallSlot }: FloatingTelegramButtonProps) {
  const { isEn } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open ? (
          <motion.div
            key="tg-quick-popover"
            role="dialog"
            aria-label={isEn ? 'Quick contact options' : 'Быстрая связь'}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="frosted-obsidian-slab-active mb-3 w-[272px] rounded-2xl p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-white">ProductFlow.ai</p>
                <p className="mt-0.5 text-[11.5px] leading-snug text-[#9A9AA2]">
                  {isEn
                    ? 'Direct engineering chat or 15-min architecture call.'
                    : 'Прямой чат с инженером или 15-минутный разбор задачи.'}
                </p>
              </div>
              <button
                type="button"
                aria-label={isEn ? 'Close quick contact' : 'Закрыть окно связи'}
                onClick={() => setOpen(false)}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3.5 flex flex-col gap-2">
              <a
                href={TELEGRAM_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  emitNeuralPulse(e.clientX, e.clientY, 1.0);
                  setOpen(false);
                }}
                className="frosted-pill-white inline-flex min-h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-xs font-semibold"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isEn ? `Message ${TELEGRAM_HANDLE}` : `Написать в ${TELEGRAM_HANDLE}`}
                </span>
              </a>

              <button
                type="button"
                onClick={(e) => {
                  emitNeuralPulse(e.clientX, e.clientY, 1.0);
                  setOpen(false);
                  onBookCallSlot();
                }}
                className="frosted-pill-dark inline-flex min-h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-xs font-medium text-white/90 hover:text-white"
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEn ? 'Pick a 15-min call slot' : 'Выбрать слот на созвон'}</span>
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <button
        type="button"
        data-testid="floating-telegram-btn"
        aria-expanded={open}
        aria-label={isEn ? 'Quick Telegram & call booking' : 'Быстрая связь в Telegram и запись на созвон'}
        onClick={(e) => {
          emitNeuralPulse(e.clientX, e.clientY, 0.9);
          setOpen((prev) => !prev);
        }}
        className="frosted-obsidian-slab-active ml-auto inline-flex h-11 items-center gap-2.5 whitespace-nowrap rounded-full px-4 text-xs font-medium text-white transition-transform duration-150 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <Send className="h-3.5 w-3.5 shrink-0 text-white" aria-hidden="true" />
        <span className="hidden sm:inline">{TELEGRAM_HANDLE}</span>
      </button>
    </div>
  );
}
