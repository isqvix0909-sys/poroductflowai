import { motion, useInView, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useRef, useState, type MouseEvent } from 'react';
import { EASE_OUT_EXPO, type ServiceCardData } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';
import { computeCardTilt, SPRING_TILT } from '../utils/motion';
import { emitNeuralPulse } from './neural/neuralPulseBus';
import { OrganicServiceVisual } from './ui/OrganicServiceVisual';

interface ServiceCardProps {
  service: ServiceCardData;
  isSelected: boolean;
  index: number;
  onSelect: () => void;
}

export function ServiceCard({ service, isSelected, index, onSelect }: ServiceCardProps) {
  const { isEn } = useLanguage();
  const outerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(outerRef, { once: true, amount: 0.05 });

  const [hovered, setHovered] = useState(false);
  const [cursorOffset, setCursorOffset] = useState({ x: 0, y: 0 });
  const [spotPos, setSpotPos] = useState({ x: -240, y: -240 });

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, SPRING_TILT);
  const rotateY = useSpring(rawRotateY, SPRING_TILT);

  const handleMouseMove = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = event.clientX - rect.left;
    const relY = event.clientY - rect.top;
    const tilt = computeCardTilt(relX, relY, rect.width, rect.height, 2.4);
    rawRotateX.set(tilt.rotateX);
    rawRotateY.set(tilt.rotateY);
    setSpotPos({ x: relX, y: relY });
    setCursorOffset({ x: tilt.nx, y: tilt.ny });
  };

  return (
    <div ref={outerRef} className="h-full" style={{ perspective: '1000px' }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ duration: 0.72, delay: index * 0.08, ease: EASE_OUT_EXPO }}
        whileHover={{ y: -4 }}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="h-full will-change-transform"
      >
        <button
          type="button"
          onClick={(e) => {
            emitNeuralPulse(e.clientX, e.clientY, 1.15);
            onSelect();
          }}
          onMouseEnter={(e) => {
            setHovered(true);
            emitNeuralPulse(e.clientX, e.clientY, 0.5);
          }}
          onMouseLeave={() => {
            setHovered(false);
            rawRotateX.set(0);
            rawRotateY.set(0);
            setCursorOffset({ x: 0, y: 0 });
            setSpotPos({ x: -240, y: -240 });
          }}
          onMouseMove={handleMouseMove}
          aria-expanded={isSelected}
          aria-controls="service-detail-panel"
          className={`group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[22px] text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
            isSelected
              ? 'frosted-obsidian-slab-active'
              : 'frosted-obsidian-slab hover:border-white/[0.24]'
          }`}
        >
          {/* Cursor-responsive soft frosted glass highlight */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background: `radial-gradient(280px circle at ${spotPos.x}px ${spotPos.y}px, rgba(255,255,255,0.12), transparent 72%)`,
            }}
          />

          {/* Upper frosted header zone */}
          <div className="relative z-10 flex items-center justify-between gap-4 border-b border-white/[0.08] px-6 pt-6 pb-5">
            <div className="min-w-0">
              <span className="font-[var(--font-mono)] text-[11px] tracking-[0.06em] tabular-nums text-white/45">
                {service.index} · {isEn ? 'Practice' : 'Направление'}
              </span>
              <h3 className="mt-1.5 font-[var(--font-display)] text-[19px] font-medium leading-[1.2] tracking-[-0.02em] text-white sm:text-[20px]">
                {service.title}
              </h3>
            </div>

            <div className="shrink-0 opacity-90 transition-opacity duration-300 group-hover:opacity-100">
              <OrganicServiceVisual
                type={service.visualType}
                offsetX={cursorOffset.x}
                offsetY={cursorOffset.y}
                hovered={hovered || isSelected}
              />
            </div>
          </div>

          {/* Lower frosted feature & pill CTA zone */}
          <div className="relative z-10 flex flex-1 flex-col justify-between px-6 pt-5 pb-6">
            <p className="text-[13.5px] leading-[1.64] text-[#9A9AA2] transition-colors duration-200 group-hover:text-white/80">
              {service.shortDescription}
            </p>

            <div className="mt-6">
              <span
                aria-hidden="true"
                className={`inline-flex h-10 w-full items-center justify-center gap-2 rounded-full text-xs font-medium tracking-[0.02em] transition-all duration-300 ${
                  isSelected
                    ? 'frosted-pill-white'
                    : 'frosted-pill-dark text-white/85 group-hover:text-white'
                }`}
              >
                <span>
                  {isSelected
                    ? isEn
                      ? 'Details Open'
                      : 'Подробности открыты'
                    : isEn
                      ? 'Explore'
                      : 'Подробнее'}
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </button>
      </motion.div>
    </div>
  );
}
