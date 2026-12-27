export type NeuralIntensityLevel = 'subtle' | 'medium' | 'high';

export interface NeuralFieldProfile {
  level: NeuralIntensityLevel;
  intensity: number;
  density: number;
  focalX: number;
  readMaskX: number;
  readMaskStrength: number;
}

interface SectionKeyframe {
  scroll: number;
  level: NeuralIntensityLevel;
  intensity: number;
  density: number;
  focalX: number;
  readMaskX: number;
  readMaskStrength: number;
}

// Continuous narrative curve: Hero (high right) -> Services (medium) -> Solutions (medium-high)
// -> Process (subtle) -> About (medium right) -> Contact (high converging)
const SECTION_KEYFRAMES: SectionKeyframe[] = [
  { scroll: 0.0, level: 'high', intensity: 0.9, density: 2.15, focalX: 0.82, readMaskX: -0.64, readMaskStrength: 0.84 },
  { scroll: 0.22, level: 'medium', intensity: 0.48, density: 2.35, focalX: 0.42, readMaskX: -0.58, readMaskStrength: 0.74 },
  { scroll: 0.46, level: 'medium', intensity: 0.46, density: 2.55, focalX: 0.05, readMaskX: 0.0, readMaskStrength: 0.72 },
  { scroll: 0.68, level: 'subtle', intensity: 0.36, density: 2.25, focalX: -0.25, readMaskX: 0.0, readMaskStrength: 0.74 },
  { scroll: 0.84, level: 'medium', intensity: 0.56, density: 2.1, focalX: 0.68, readMaskX: -0.6, readMaskStrength: 0.82 },
  { scroll: 1.0, level: 'high', intensity: 0.82, density: 2.2, focalX: 0.22, readMaskX: -0.25, readMaskStrength: 0.72 },
];

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

export function computeSectionFieldProfile(scrollProgress: number): NeuralFieldProfile {
  const s = clamp01(scrollProgress);

  for (let i = 0; i < SECTION_KEYFRAMES.length - 1; i++) {
    const start = SECTION_KEYFRAMES[i];
    const end = SECTION_KEYFRAMES[i + 1];
    if (s >= start.scroll && s <= end.scroll) {
      const span = Math.max(0.0001, end.scroll - start.scroll);
      const localT = smoothstep((s - start.scroll) / span);
      return {
        level: localT < 0.5 ? start.level : end.level,
        intensity: lerp(start.intensity, end.intensity, localT),
        density: lerp(start.density, end.density, localT),
        focalX: lerp(start.focalX, end.focalX, localT),
        readMaskX: lerp(start.readMaskX, end.readMaskX, localT),
        readMaskStrength: lerp(start.readMaskStrength, end.readMaskStrength, localT),
      };
    }
  }

  const last = SECTION_KEYFRAMES[SECTION_KEYFRAMES.length - 1];
  return {
    level: last.level,
    intensity: last.intensity,
    density: last.density,
    focalX: last.focalX,
    readMaskX: last.readMaskX,
    readMaskStrength: last.readMaskStrength,
  };
}

export function computeActiveNodeIndex(progress: number, count: number): number {
  if (count <= 1) return 0;
  const clamped = clamp01(progress);
  return Math.min(count - 1, Math.floor(clamped * count));
}

export function computeStageActivation(
  progress: number,
  stageIndex: number,
  totalStages: number,
): number {
  if (totalStages <= 1) return 1;
  const clamped = clamp01(progress);
  const threshold = stageIndex / (totalStages - 1);
  const windowSize = 0.24;
  return clamp01((clamped - (threshold - windowSize)) / windowSize);
}
