import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { EASE_OUT_EXPO } from '../data/content';

export interface SplitToken {
  text: string;
  className?: string;
}

interface SplitRevealProps {
  lines: (string | SplitToken[])[];
  delay?: number;
  stagger?: number;
  mode?: 'mount' | 'inView';
  lineClassName?: string;
}

export function SplitReveal({
  lines,
  delay = 0,
  stagger = 0.055,
  mode = 'inView',
  lineClassName = 'block',
}: SplitRevealProps) {
  // Observe the static outer container rather than translated child tokens so y: 115% never hides them from IntersectionObserver.
  const containerRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(containerRef, { once: true, amount: 0.05 });
  const visible = mode === 'mount' || inView;

  let tokenIndex = 0;

  return (
    <span ref={containerRef} className="block">
      {lines.map((line, lineIdx) => {
        const tokens: SplitToken[] =
          typeof line === 'string'
            ? line.split(' ').map((word) => ({ text: word }))
            : line.flatMap((part) =>
                part.text.split(' ').map((word) => ({ text: word, className: part.className })),
              );

        return (
          <span key={lineIdx} className={lineClassName}>
            {tokens.map((token, wordIdx) => {
              const current = tokenIndex++;
              return (
                <span
                  key={`${lineIdx}-${wordIdx}`}
                  className="inline-block overflow-hidden align-bottom py-[0.06em] -my-[0.06em]"
                >
                  <motion.span
                    initial={{ y: '115%', rotate: 2.2, opacity: 0 }}
                    animate={
                      visible
                        ? { y: '0%', rotate: 0, opacity: 1 }
                        : { y: '115%', rotate: 2.2, opacity: 0 }
                    }
                    transition={{
                      duration: 0.72,
                      delay: delay + current * stagger,
                      ease: EASE_OUT_EXPO,
                    }}
                    className={`inline-block origin-bottom-left will-change-transform ${token.className ?? ''}`}
                  >
                    {token.text}
                  </motion.span>
                  {wordIdx < tokens.length - 1 ? '\u00A0' : null}
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}
