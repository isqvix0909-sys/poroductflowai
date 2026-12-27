import { motion, useInView } from 'framer-motion';
import { useRef, type ReactNode } from 'react';
import { EASE_OUT_EXPO } from '../../data/content';

interface NeuralRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function NeuralReveal({ children, className = '', delay = 0, y = 24 }: NeuralRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.05 });

  return (
    <div ref={ref} className={className}>
      <motion.div
        initial={{ opacity: 0, y }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
        transition={{ duration: 0.72, delay, ease: EASE_OUT_EXPO }}
      >
        {children}
      </motion.div>
    </div>
  );
}
