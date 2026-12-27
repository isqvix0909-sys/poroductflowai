import type { ReactNode } from 'react';
import { NeuralReveal } from '../neural/NeuralReveal';

interface SectionHeadingProps {
  kicker: string;
  title: ReactNode;
  description?: string;
  className?: string;
  as?: 'h1' | 'h2';
}

export function SectionHeading({
  kicker,
  title,
  description,
  className = '',
  as = 'h2',
}: SectionHeadingProps) {
  const HeadingTag = as;
  return (
    <NeuralReveal className={className}>
      <div className="inline-flex items-center gap-3 text-xs font-medium tracking-[0.06em] text-[#A0A0A0]">
        <span aria-hidden="true" className="h-px w-6 bg-white/40" />
        <span>{kicker}</span>
      </div>
      <HeadingTag className="mt-5 font-[var(--font-display)] text-[clamp(2rem,3.6vw,3.15rem)] font-medium leading-[1.08] tracking-[-0.03em] text-white">
        {title}
      </HeadingTag>
      {description ? (
        <p className="mt-5 max-w-[44ch] text-[15px] leading-[1.68] text-[#A0A0A0]">
          {description}
        </p>
      ) : null}
    </NeuralReveal>
  );
}
