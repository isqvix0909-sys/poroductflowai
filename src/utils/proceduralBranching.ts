import type { Vec3 } from './liveBackground3D';

export interface ProceduralBranchSegment {
  id: number;
  depth: number;
  points: Vec3[];
  startProgress: number;
  endProgress: number;
  thickness: number;
  brightness: number;
}

export interface ProceduralNeuralTree {
  segments: ProceduralBranchSegment[];
  junctions: Array<{ position: Vec3; triggerProgress: number; radius: number }>;
}

export interface IntroCameraState {
  position: Vec3;
  lookAt: Vec3;
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 3);
}

/**
 * Generates a deterministic recursive 3D organic root / neural branching network
 * radiating from origin (0, 0, 0) — mapped to the exact center of the «НАЧАТЬ» button.
 * Branches curve organically (never straight geometric lines), fork across 4 depths,
 * and span beyond viewport edges to seamlessly seed the full-screen neural web.
 */
export function generateProceduralNeuralTree(
  primaryBranches = 9,
  maxDepth = 3,
): ProceduralNeuralTree {
  const segments: ProceduralBranchSegment[] = [];
  const junctions: Array<{ position: Vec3; triggerProgress: number; radius: number }> = [];

  let nextId = 0;
  let rngState = 17;
  const rand = () => {
    rngState += 1;
    return seededRandom(rngState * 1.37);
  };

  interface BranchTask {
    origin: Vec3;
    angle: number;
    length: number;
    depth: number;
    startProgress: number;
  }

  const queue: BranchTask[] = [];

  for (let i = 0; i < primaryBranches; i++) {
    const baseAngle = (i / primaryBranches) * Math.PI * 2 + (rand() - 0.5) * 0.28;
    // Slight aspect stretch horizontally so widescreen edges fill harmoniously
    const dirBoost = 1 + 0.22 * Math.abs(Math.cos(baseAngle));
    const len = (2.15 + rand() * 0.55) * dirBoost;
    queue.push({
      origin: { x: 0, y: 0, z: 0 },
      angle: baseAngle,
      length: len,
      depth: 0,
      startProgress: i * 0.012,
    });
  }

  let cursor = 0;
  while (cursor < queue.length && segments.length < 220) {
    const task = queue[cursor++];
    const { origin, angle, length, depth, startProgress } = task;
    if (depth > maxDepth) continue;

    const steps = depth === 0 ? 14 : depth === 1 ? 11 : 8;
    const stepLen = length / steps;
    const points: Vec3[] = [{ ...origin }];

    let curX = origin.x;
    let curY = origin.y;
    let curZ = origin.z;
    let curAngle = angle;
    const curlDir = rand() > 0.5 ? 1 : -1;
    const curlRate = (0.045 + rand() * 0.055) * curlDir;
    const zDrift = (rand() - 0.5) * (depth === 0 ? 0.16 : 0.24);
    const waveFreq = 0.55 + rand() * 0.45;
    const wavePhase = rand() * Math.PI * 2;

    for (let s = 1; s <= steps; s++) {
      const ratio = s / steps;
      curAngle += curlRate + Math.sin(ratio * Math.PI * 2 * waveFreq + wavePhase) * 0.085;
      curX += Math.cos(curAngle) * stepLen;
      curY += Math.sin(curAngle) * stepLen;
      curZ += zDrift * stepLen * Math.sin(ratio * Math.PI);
      points.push({ x: curX, y: curY, z: curZ });
    }

    const duration = depth === 0 ? 0.32 : depth === 1 ? 0.27 : depth === 2 ? 0.24 : 0.2;
    const endProgress = Math.min(0.98, startProgress + duration);
    const thickness = Math.max(0.008, 0.036 * Math.pow(0.64, depth));
    const brightness = Math.max(0.42, 1.0 - depth * 0.15);

    segments.push({
      id: nextId++,
      depth,
      points,
      startProgress,
      endProgress,
      thickness,
      brightness,
    });

    if (depth < maxDepth) {
      const tip = points[points.length - 1];
      junctions.push({
        position: { ...tip },
        triggerProgress: endProgress,
        radius: 0.048 * Math.pow(0.75, depth),
      });

      // Mid-branch organic offshoot
      if (depth <= 1) {
        const midIdx = Math.floor(points.length * (0.48 + rand() * 0.2));
        const midPt = points[midIdx];
        const midProg = startProgress + (endProgress - startProgress) * (midIdx / steps);
        const sideSign = rand() > 0.5 ? 1 : -1;
        queue.push({
          origin: midPt,
          angle: curAngle + sideSign * (0.42 + rand() * 0.36),
          length: length * (0.64 + rand() * 0.18),
          depth: depth + 1,
          startProgress: Math.min(0.72, midProg + 0.02),
        });
      }

      // Terminal organic Y-fork
      const forkCount = depth === 2 && rand() > 0.65 ? 1 : 2;
      for (let f = 0; f < forkCount; f++) {
        const spread = forkCount === 1
          ? (rand() - 0.5) * 0.5
          : (f === 0 ? -1 : 1) * (0.28 + rand() * 0.34);
        queue.push({
          origin: tip,
          angle: curAngle + spread,
          length: length * (0.72 + rand() * 0.18),
          depth: depth + 1,
          startProgress: Math.min(0.78, endProgress - 0.04),
        });
      }
    }
  }

  return { segments, junctions };
}

/**
 * Evaluates how much of a procedural branch segment [0..1] has grown at global growthProgress [0..1].
 */
export function computeSegmentDrawRatio(
  segment: Pick<ProceduralBranchSegment, 'startProgress' | 'endProgress'>,
  growthProgress: number,
): number {
  const g = clamp01(growthProgress);
  if (g <= segment.startProgress) return 0;
  const span = Math.max(0.0001, segment.endProgress - segment.startProgress);
  return easeOutCubic((g - segment.startProgress) / span);
}

/**
 * Computes smooth 3D camera zoom-in & subtle spatial parallax during the intro transition.
 */
export function computeIntroCameraState(
  zoomProgress: number,
  timeSec: number,
  cursorX: number,
  cursorY: number,
  reducedMotion = false,
): IntroCameraState {
  const zProg = clamp01(zoomProgress);
  const t = reducedMotion ? 0 : Math.max(0, Number.isFinite(timeSec) ? timeSec : 0);
  const cx = reducedMotion ? 0 : Math.max(-1, Math.min(1, Number.isFinite(cursorX) ? cursorX : 0));
  const cy = reducedMotion ? 0 : Math.max(-1, Math.min(1, Number.isFinite(cursorY) ? cursorY : 0));

  const easedZoom = reducedMotion ? zProg * 0.25 : easeOutCubic(zProg);

  return {
    position: {
      x: Math.sin(t * 0.22) * 0.14 + cx * 0.42 + easedZoom * 0.35,
      y: Math.cos(t * 0.18) * 0.1 + cy * 0.28 - easedZoom * 0.12,
      z: 9.2 - easedZoom * 2.85,
    },
    lookAt: {
      x: cx * 0.14 + easedZoom * 0.25,
      y: cy * 0.1,
      z: -1.8,
    },
  };
}
