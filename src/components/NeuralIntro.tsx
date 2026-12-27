import { motion } from 'framer-motion';
import gsap from 'gsap';
import { useCallback, useEffect, useRef, useState } from 'react';
import { EASE_OUT_EXPO } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';
import { computeMagneticPull, SPRING_MAGNETIC } from '../utils/motion';
import {
  normalizeViewportPoint,
  pushWavePulse,
  type GrowthPhase,
} from '../utils/neuralIntro';
import { BrandMark } from './BrandMark';
import { NeuralIntroCanvas, type NeuralInteractionState } from './NeuralIntroCanvas';

interface NeuralIntroProps {
  onStartReveal: () => void;
  onComplete: () => void;
}

export function NeuralIntro({ onStartReveal, onComplete }: NeuralIntroProps) {
  const { isEn } = useLanguage();
  const rootRef = useRef<HTMLDivElement>(null);
  const uiRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const lastWavePosRef = useRef<{ x: number; y: number; time: number }>({
    x: -100,
    y: -100,
    time: 0,
  });

  const interactionRef = useRef<NeuralInteractionState>({
    targetMouseX: 0.5,
    targetMouseY: 0.5,
    mouseActive: 0,
    buttonHover: 0,
    buttonX: 0.5,
    buttonY: 0.42,
    waves: [],
    clickX: 0.5,
    clickY: 0.42,
    pulse: 0,
    branchGrowth: 0,
    webMorph: 0,
    cameraZoom: 0,
    branchFade: 0,
    phase: 'idle',
  });

  const [phase, setPhase] = useState<GrowthPhase>('idle');
  const [entering, setEntering] = useState(false);
  const [btnOffset, setBtnOffset] = useState({ x: 0, y: 0 });

  const syncButtonPosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const norm = normalizeViewportPoint(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      window.innerWidth,
      window.innerHeight,
    );
    interactionRef.current.buttonX = norm.x;
    interactionRef.current.buttonY = norm.y;
  }, []);

  useEffect(() => {
    const raf = window.requestAnimationFrame(syncButtonPosition);
    window.addEventListener('resize', syncButtonPosition);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncButtonPosition);
      document.body.style.overflow = prevOverflow;
      timelineRef.current?.kill();
    };
  }, [syncButtonPosition]);

  const emitPointerUpdate = (clientX: number, clientY: number, forceWave = false) => {
    const norm = normalizeViewportPoint(clientX, clientY, window.innerWidth, window.innerHeight);
    const state = interactionRef.current;
    state.targetMouseX = norm.x;
    state.targetMouseY = norm.y;
    state.mouseActive = 1;

    // Gentle magnetic reaction on the «НАЧАТЬ» button while idle
    if (!entering && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const pull = computeMagneticPull(
        clientX - (rect.left + rect.width / 2),
        clientY - (rect.top + rect.height / 2),
        150,
        12,
      );
      setBtnOffset(pull);
    }

    const now = performance.now();
    const last = lastWavePosRef.current;
    const dist = Math.hypot(clientX - last.x, clientY - last.y);
    if (forceWave || (dist > 56 && now - last.time > 120)) {
      state.waves = pushWavePulse(state.waves, {
        x: norm.x,
        y: norm.y,
        time: now,
        strength: forceWave ? 1.0 : Math.min(1, 0.4 + dist / 260),
      });
      lastWavePosRef.current = { x: clientX, y: clientY, time: now };
    }
  };

  const handleStartClick = () => {
    if (entering) return;
    setEntering(true);
    setBtnOffset({ x: 0, y: 0 });

    const btn = buttonRef.current;
    const rect = btn?.getBoundingClientRect();
    const centerX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const centerY = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.56;

    const norm = normalizeViewportPoint(centerX, centerY, window.innerWidth, window.innerHeight);
    const now = performance.now();
    const state = interactionRef.current;
    state.clickX = norm.x;
    state.clickY = norm.y;
    state.buttonX = norm.x;
    state.buttonY = norm.y;
    state.targetMouseX = norm.x;
    state.targetMouseY = norm.y;
    state.waves = pushWavePulse(state.waves, {
      x: norm.x,
      y: norm.y,
      time: now,
      strength: 1.25,
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPhase('pulse');
    state.phase = 'pulse';

    timelineRef.current?.kill();

    if (reducedMotion) {
      const tl = gsap.timeline({
        onComplete: () => {
          state.phase = 'complete';
          setPhase('complete');
          onComplete();
        },
      });
      tl.call(onStartReveal, undefined, 0.05)
        .to(uiRef.current, { opacity: 0, duration: 0.25, ease: 'power2.out' }, 0)
        .to(state, { webMorph: 1, duration: 0.35, ease: 'power1.out' }, 0)
        .to(rootRef.current, { opacity: 0, duration: 0.35, ease: 'power2.inOut' }, 0.25);
      timelineRef.current = tl;
      return;
    }

    // Full GSAP cinematic sequence:
    // 1) Ignition pulse & UI dissolve
    // 2) Thin glowing procedural branches sprout from «НАЧАТЬ» center & spread across screen
    // 3) Smooth 3D camera zoom into the growing organic neural network
    // 4) Network fills screen & seamlessly morphs into the homepage background
    // 5) Homepage UI gently manifests over the unified background
    const tl = gsap.timeline({
      onComplete: () => {
        state.phase = 'complete';
        setPhase('complete');
        onComplete();
      },
    });

    tl.to(state, { pulse: 1, duration: 0.24, ease: 'power2.out' }, 0)
      .to(state, { pulse: 0, duration: 0.58, ease: 'power2.inOut' }, 0.24)
      .to(
        uiRef.current,
        {
          opacity: 0,
          scale: 0.96,
          duration: 0.48,
          ease: 'power2.out',
        },
        0.04,
      )
      .call(
        () => {
          state.phase = 'branching';
          setPhase('branching');
        },
        undefined,
        0.16,
      )
      .to(state, { branchGrowth: 1, duration: 1.85, ease: 'power2.inOut' }, 0.05)
      .to(state, { cameraZoom: 1, duration: 2.35, ease: 'power2.inOut' }, 0.22)
      .call(
        () => {
          state.phase = 'takeover';
          setPhase('takeover');
        },
        undefined,
        1.05,
      )
      .to(state, { webMorph: 1, duration: 1.55, ease: 'power2.inOut' }, 0.78)
      .to(state, { branchFade: 1, duration: 0.72, ease: 'power2.out' }, 1.75)
      .call(onStartReveal, undefined, 2.08)
      .to(
        rootRef.current,
        {
          opacity: 0,
          duration: 0.82,
          ease: 'power2.inOut',
        },
        2.18,
      );

    timelineRef.current = tl;
  };

  return (
    <div
      ref={rootRef}
      data-testid="neural-intro"
      data-intro-phase={phase}
      onPointerMove={(e) => emitPointerUpdate(e.clientX, e.clientY)}
      onPointerDown={(e) => emitPointerUpdate(e.clientX, e.clientY, true)}
      onPointerLeave={() => {
        interactionRef.current.mouseActive = 0;
        setBtnOffset({ x: 0, y: 0 });
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black select-none"
    >
      <NeuralIntroCanvas interactionRef={interactionRef} />

      <div
        ref={uiRef}
        className="relative z-10 flex w-full max-w-2xl flex-col items-center px-6 text-center will-change-[opacity,transform]"
      >
        {/* Stage 2: Minimalist PRODUCTFLOW.AI logo emerges from pure black */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, delay: 0.3, ease: EASE_OUT_EXPO }}
          className="flex flex-col items-center gap-4"
        >
          <BrandMark className="h-9 w-9 text-white/95 sm:h-11 sm:w-11" />
          <h1 className="font-[var(--font-display)] text-[clamp(1.7rem,5.2vw,4.25rem)] font-medium leading-none tracking-[0.14em] text-white sm:tracking-[0.18em]">
            PRODUCTFLOW.AI
          </h1>
        </motion.div>

        {/* Stage 3 & 4: Minimalist «НАЧАТЬ» button with magnetic cursor reaction */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.85, ease: EASE_OUT_EXPO }}
          className="mt-10 sm:mt-12"
        >
          <motion.button
            ref={buttonRef}
            type="button"
            disabled={entering}
            onClick={handleStartClick}
            onPointerEnter={() => {
              syncButtonPosition();
              interactionRef.current.buttonHover = 1;
            }}
            onPointerLeave={() => {
              interactionRef.current.buttonHover = 0;
              setBtnOffset({ x: 0, y: 0 });
            }}
            animate={{ x: btnOffset.x, y: btnOffset.y }}
            whileHover={{ scale: 1.045 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', ...SPRING_MAGNETIC }}
            className="group relative inline-flex min-h-12 items-center justify-center overflow-hidden rounded-full border border-white/35 bg-black/80 px-10 py-3.5 text-[12px] font-medium tracking-[0.28em] text-white uppercase transition-[border-color,background-color,box-shadow] duration-300 hover:border-white/90 hover:bg-white/[0.04] hover:shadow-[0_0_32px_rgba(220,235,255,0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:pointer-events-none"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-full w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[320%]"
            />
            <span className="relative z-10 pl-[0.28em]">{isEn ? 'START' : 'НАЧАТЬ'}</span>
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
