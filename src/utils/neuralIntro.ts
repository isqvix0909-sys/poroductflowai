export const INTRO_SEEN_KEY = 'productflow_neural_intro_seen_v1';
export const INTRO_TRANSITION_DURATION = 2.15;
export const MAX_WAVE_PULSES = 6;

export type GrowthPhase = 'idle' | 'pulse' | 'branching' | 'takeover' | 'flash' | 'complete';

export interface GrowthTimelineState {
  phase: GrowthPhase;
  progress: number;
  pulse: number;
  branchGrowth: number;
  takeover: number;
  brightness: number;
  flash: number;
  uiOpacity: number;
  siteReveal: number;
  complete: boolean;
}

export interface WavePulse {
  x: number;
  y: number;
  time: number;
  strength: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function normalizeViewportPoint(
  clientX: number,
  clientY: number,
  width: number,
  height: number,
): { x: number; y: number } {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  return {
    x: clamp01(clientX / safeW),
    y: clamp01(1 - clientY / safeH),
  };
}

export function computeGrowthTimeline(
  elapsedSec: number,
  durationSec = INTRO_TRANSITION_DURATION,
): GrowthTimelineState {
  if (elapsedSec <= 0) {
    return {
      phase: 'idle',
      progress: 0,
      pulse: 0,
      branchGrowth: 0,
      takeover: 0,
      brightness: 0,
      flash: 0,
      uiOpacity: 1,
      siteReveal: 0,
      complete: false,
    };
  }

  const t = clamp01(elapsedSec / durationSec);
  const pulseIn = smoothstep(0.0, 0.14, t);
  const pulseOut = 1 - smoothstep(0.24, 0.56, t);
  const pulse = pulseIn * pulseOut;

  const branchGrowth = smoothstep(0.06, 0.72, t);
  const takeover = smoothstep(0.32, 0.86, t);
  const brightness = smoothstep(0.55, 0.88, t);

  const flashRise = smoothstep(0.76, 0.88, t);
  const flashFade = 1 - smoothstep(0.9, 1.0, t);
  const flash = flashRise * flashFade;

  const uiOpacity = 1 - smoothstep(0.02, 0.24, t);
  const siteReveal = smoothstep(0.84, 1.0, t);

  let phase: GrowthPhase = 'pulse';
  if (t >= 1) {
    phase = 'complete';
  } else if (t >= 0.76) {
    phase = 'flash';
  } else if (t >= 0.44) {
    phase = 'takeover';
  } else if (t >= 0.15) {
    phase = 'branching';
  }

  return {
    phase,
    progress: t,
    pulse,
    branchGrowth,
    takeover,
    brightness,
    flash,
    uiOpacity,
    siteReveal,
    complete: t >= 1,
  };
}

export function pushWavePulse(
  waves: WavePulse[],
  next: WavePulse,
  maxCount = MAX_WAVE_PULSES,
): WavePulse[] {
  const updated = [...waves, next];
  return updated.length > maxCount ? updated.slice(updated.length - maxCount) : updated;
}

export function shouldShowIntro(
  search: string,
  storage?: Pick<Storage, 'getItem'> | null,
): boolean {
  const params = new URLSearchParams(search);
  if (params.get('autostart') === '1') return false;
  if (params.get('intro') === '1') return true;
  if (!storage) return true;
  try {
    return storage.getItem(INTRO_SEEN_KEY) !== '1';
  } catch {
    return true;
  }
}

export function markIntroEntered(storage?: Pick<Storage, 'setItem'> | null): void {
  if (!storage) return;
  try {
    storage.setItem(INTRO_SEEN_KEY, '1');
  } catch {
    // Restricted browser storage mode
  }
}
