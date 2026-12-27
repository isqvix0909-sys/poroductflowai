import { motion, useMotionValue, useSpring } from 'framer-motion';
import type { ReactNode } from 'react';
import { computeMagneticPull, SPRING_MAGNETIC } from '../utils/motion';

interface MagneticWrapperProps {
  children: ReactNode;
  maxOffset?: number;
}

export function MagneticWrapper({ children, maxOffset = 9 }: MagneticWrapperProps) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING_MAGNETIC);
  const y = useSpring(rawY, SPRING_MAGNETIC);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const radius = Math.max(rect.width, rect.height) * 0.85;
    const pull = computeMagneticPull(dx, dy, radius, maxOffset);
    rawX.set(pull.x);
    rawY.set(pull.y);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ x, y }}
      className="inline-block will-change-transform"
    >
      {children}
    </motion.div>
  );
}
