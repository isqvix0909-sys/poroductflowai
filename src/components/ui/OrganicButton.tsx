import { useState, type MouseEvent, type ReactNode } from 'react';
import { MagneticWrapper } from '../MagneticButton';
import { emitNeuralPulse } from '../neural/neuralPulseBus';

type ButtonVariant = 'primary' | 'outline' | 'ghost';

interface BaseProps {
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
  pulseStrength?: number;
  ariaLabel?: string;
  testId?: string;
}

interface ButtonModeProps extends BaseProps {
  href?: undefined;
  type?: 'button' | 'submit';
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

interface LinkModeProps extends BaseProps {
  href: string;
  target?: string;
  rel?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

export type OrganicButtonProps = ButtonModeProps | LinkModeProps;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-white text-black border border-white hover:bg-neutral-200 focus-visible:outline-white',
  outline:
    'bg-black/80 text-white border border-white/[0.22] hover:border-white/60 hover:bg-white/[0.06] focus-visible:outline-white',
  ghost:
    'bg-transparent text-[#A0A0A0] border-b border-white/25 rounded-none px-0 py-1 hover:text-white hover:border-white/70 focus-visible:outline-white',
};

export function OrganicButton(props: OrganicButtonProps) {
  const {
    variant = 'primary',
    className = '',
    children,
    pulseStrength = 1.05,
    ariaLabel,
    testId,
  } = props;
  const [pulsing, setPulsing] = useState(false);

  const firePulse = (clientX: number, clientY: number, multiplier = 1) => {
    emitNeuralPulse(clientX, clientY, pulseStrength * multiplier);
    setPulsing(true);
    window.setTimeout(() => setPulsing(false), 420);
  };

  const baseClass =
    variant === 'ghost'
      ? `group relative inline-flex min-h-10 items-center gap-2 whitespace-nowrap shrink-0 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 ${VARIANT_CLASSES.ghost} ${className}`
      : `group relative inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap shrink-0 rounded-full px-7 py-3 text-sm font-medium tracking-[-0.01em] transition-all duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 ${VARIANT_CLASSES[variant]} ${className}`;

  const sheenAndPulse =
    variant !== 'ghost' ? (
      <>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
        />
        {pulsing ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border border-white/70 animate-ping"
          />
        ) : null}
      </>
    ) : null;

  if (props.href !== undefined) {
    const { href, target, rel, onClick } = props;
    return (
      <MagneticWrapper>
        <a
          href={href}
          target={target}
          rel={rel}
          aria-label={ariaLabel}
          data-testid={testId}
          onMouseEnter={(e) => emitNeuralPulse(e.clientX, e.clientY, 0.45)}
          onClick={(e) => {
            firePulse(e.clientX, e.clientY, 1.35);
            onClick?.(e);
          }}
          className={baseClass}
        >
          {sheenAndPulse}
          <span className="relative z-10 inline-flex items-center gap-2.5">{children}</span>
        </a>
      </MagneticWrapper>
    );
  }

  const { type = 'button', onClick } = props;
  return (
    <MagneticWrapper>
      <button
        type={type}
        aria-label={ariaLabel}
        data-testid={testId}
        onMouseEnter={(e) => emitNeuralPulse(e.clientX, e.clientY, 0.45)}
        onClick={(e) => {
          firePulse(e.clientX, e.clientY, 1.25);
          onClick?.(e);
        }}
        className={baseClass}
      >
        {sheenAndPulse}
        <span className="relative z-10 inline-flex items-center gap-2.5">{children}</span>
      </button>
    </MagneticWrapper>
  );
}
