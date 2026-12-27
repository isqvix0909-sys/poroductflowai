export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface CameraPose {
  position: Vec3;
  lookAt: Vec3;
  roll: number;
}

export interface ColdLightRigState {
  keyPos: Vec3;
  keyIntensity: number;
  rimPos: Vec3;
  rimIntensity: number;
  fillPos: Vec3;
  fillIntensity: number;
  accentPos: Vec3;
  accentIntensity: number;
}

export interface SpatialLayerTransform {
  position: Vec3;
  rotation: Vec3;
  scale: number;
}

export interface FloatingBodySeed {
  id: number;
  base: Vec3;
  radius: number;
  layerDepth: number;
  phase: number;
  driftAmp: Vec3;
  driftFreq: Vec3;
}

export interface FloatingBodyState {
  id: number;
  position: Vec3;
  velocity: Vec3;
  radius: number;
  layerDepth: number;
  phase: number;
  base: Vec3;
  driftAmp: Vec3;
  driftFreq: Vec3;
  proximityGlow: number;
}

// Irrational frequency multipliers prevent any visible looping seam over long sessions.
const PHI = 1.61803398875;
const SQRT2 = Math.SQRT2;
const SQRT3 = 1.73205080757;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

export function computeQuasiPeriodicCamera(
  timeSec: number,
  scrollProgress: number,
  cursorX: number,
  cursorY: number,
  reducedMotion = false,
): CameraPose {
  const t = reducedMotion ? 0 : Math.max(0, Number.isFinite(timeSec) ? timeSec : 0);
  const s = clamp(scrollProgress, 0, 1);
  const cx = reducedMotion ? 0 : clamp(cursorX, -1, 1);
  const cy = reducedMotion ? 0 : clamp(cursorY, -1, 1);

  const driftX =
    Math.sin(t * 0.16) * 0.52 +
    Math.cos(t * 0.16 * SQRT2 + 0.9) * 0.24;
  const driftY =
    Math.cos(t * 0.13 * PHI + 0.4) * 0.34 +
    Math.sin(t * 0.11 * SQRT3 + 1.7) * 0.16;
  const driftZ =
    Math.sin(t * 0.12 * SQRT2 + 2.1) * 0.45 +
    Math.cos(t * 0.09 * PHI) * 0.22;

  const scrollY = -s * 2.15;
  const scrollZ = Math.sin(s * Math.PI) * 0.65;
  const scrollX = Math.sin(s * Math.PI * 1.5) * 0.38;

  const position: Vec3 = {
    x: driftX + scrollX + cx * 0.58,
    y: 0.18 + driftY + scrollY + cy * 0.36,
    z: 8.6 + driftZ + scrollZ,
  };

  const lookAt: Vec3 = {
    x: 0.35 + Math.sin(t * 0.11 * PHI + 1.1) * 0.28 + cx * 0.22,
    y: -0.08 + scrollY * 0.85 + Math.cos(t * 0.14 * SQRT2) * 0.16 + cy * 0.15,
    z: -4.2,
  };

  const roll =
    Math.sin(t * 0.095 * SQRT3 + 0.6) * 0.022 +
    cx * -0.014;

  return { position, lookAt, roll };
}

export function computeDynamicColdLights(
  timeSec: number,
  cursorX: number,
  cursorY: number,
  pulseEnergy: number,
  reducedMotion = false,
): ColdLightRigState {
  const t = reducedMotion ? 0 : Math.max(0, Number.isFinite(timeSec) ? timeSec : 0);
  const cx = reducedMotion ? 0 : clamp(cursorX, -1, 1);
  const cy = reducedMotion ? 0 : clamp(cursorY, -1, 1);
  const pulse = clamp(pulseEnergy, 0, 2.5);

  return {
    keyPos: {
      x: 5.5 + Math.cos(t * 0.23) * 3.4 + cx * 1.4,
      y: 6.2 + Math.sin(t * 0.19 * SQRT2) * 2.4 + cy * 1.1,
      z: 6.8 + Math.sin(t * 0.17 * PHI) * 2.1,
    },
    keyIntensity: 2.9 + Math.sin(t * 0.31) * 0.25 + pulse * 0.45,

    rimPos: {
      x: -4.8 + Math.sin(t * 0.21 * PHI + 0.8) * 4.2,
      y: 3.1 + Math.cos(t * 0.18 * SQRT3) * 2.8,
      z: -6.4 + Math.cos(t * 0.16 * SQRT2) * 2.4,
    },
    rimIntensity: 48 + Math.cos(t * 0.27 * SQRT2) * 8 + pulse * 14,

    fillPos: {
      x: -6.2 + Math.cos(t * 0.17 * SQRT3 + 1.9) * 3.6,
      y: -3.8 + Math.sin(t * 0.22) * 2.6,
      z: 3.4 + Math.sin(t * 0.14 * PHI) * 2.2,
    },
    fillIntensity: 32 + Math.sin(t * 0.24 * PHI) * 6 + pulse * 8,

    accentPos: {
      x: 2.9 + Math.sin(t * 0.29 * SQRT2 + 2.4) * 3.5 + cx * 2.6,
      y: 0.4 + Math.cos(t * 0.25 * PHI + 0.5) * 2.7 + cy * 1.8,
      z: 2.8 + Math.cos(t * 0.2 * SQRT3) * 2.1,
    },
    accentIntensity: 42 + Math.sin(t * 0.35 + 1.2) * 7 + pulse * 18,
  };
}

export function computeRibbonLayerTransform(
  layerIndex: number,
  timeSec: number,
  scrollProgress: number,
  cursorX: number,
  cursorY: number,
  reducedMotion = false,
): SpatialLayerTransform {
  const t = reducedMotion ? 0 : Math.max(0, Number.isFinite(timeSec) ? timeSec : 0);
  const s = clamp(scrollProgress, 0, 1);
  const cx = reducedMotion ? 0 : clamp(cursorX, -1, 1);
  const cy = reducedMotion ? 0 : clamp(cursorY, -1, 1);

  const seed = layerIndex + 1;
  const speed = 0.085 + (layerIndex % 3) * 0.022;
  const parallaxFactor = 0.28 + (layerIndex % 4) * 0.16;

  return {
    position: {
      x:
        Math.sin(t * speed * SQRT2 + seed * 1.41) * 0.65 +
        cx * parallaxFactor * 0.42,
      y:
        Math.cos(t * speed * PHI + seed * 2.13) * 0.52 +
        s * (0.95 + parallaxFactor * 1.35) +
        cy * parallaxFactor * 0.28,
      z: Math.sin(t * speed * 0.85 + seed * 0.93) * 0.48,
    },
    rotation: {
      x: Math.sin(t * speed * 0.9 + seed * 1.7) * 0.12,
      y: Math.cos(t * speed * 0.72 * SQRT3 + seed * 0.8) * 0.16,
      z: Math.sin(t * speed * 0.64 * PHI + seed * 2.3) * 0.09,
    },
    scale: 1 + Math.sin(t * speed * 1.15 + seed) * 0.035,
  };
}

export function createFloatingBodySeeds(): FloatingBodySeed[] {
  const configs: Array<[number, number, number, number, number]> = [
    // [x, y, z, radius, layerDepth] — framed cleanly in negative space around the sculptures
    [0.55, 2.75, -2.5, 0.24, 0.96],
    [0.85, -1.35, -2.2, 0.19, 1.02],
    [5.35, 2.35, -3.4, 0.34, 0.82],
    [4.45, -2.15, -2.7, 0.25, 0.9],
    [5.85, -0.35, -4.8, 0.38, 0.66],
    [-5.85, 2.65, -4.6, 0.3, 0.72],
    [-5.45, -2.75, -4.2, 0.28, 0.76],
    [2.75, -3.15, -4.9, 0.22, 0.64],
  ];

  return configs.map(([x, y, z, radius, layerDepth], index) => ({
    id: index,
    base: { x, y, z },
    radius,
    layerDepth,
    phase: index * 1.37 + 0.45,
    driftAmp: {
      x: 0.36 + (index % 4) * 0.12,
      y: 0.32 + ((index + 1) % 3) * 0.13,
      z: 0.28 + ((index + 2) % 3) * 0.1,
    },
    driftFreq: {
      x: 0.14 + (index % 5) * 0.028,
      y: 0.12 * SQRT2 + ((index + 2) % 4) * 0.024,
      z: 0.11 * PHI + ((index + 1) % 3) * 0.022,
    },
  }));
}

export function createInitialFloatingBodies(
  seeds: FloatingBodySeed[] = createFloatingBodySeeds(),
): FloatingBodyState[] {
  return seeds.map((seed) => ({
    id: seed.id,
    position: { ...seed.base },
    velocity: { x: 0, y: 0, z: 0 },
    radius: seed.radius,
    layerDepth: seed.layerDepth,
    phase: seed.phase,
    base: { ...seed.base },
    driftAmp: { ...seed.driftAmp },
    driftFreq: { ...seed.driftFreq },
    proximityGlow: 0,
  }));
}

export function stepFloatingBodies(
  bodies: FloatingBodyState[],
  timeSec: number,
  dt: number,
  cursorX: number,
  cursorY: number,
  scrollProgress: number,
  pulseEnergy: number,
  reducedMotion = false,
): FloatingBodyState[] {
  const safeDt = clamp(dt, 0.001, 0.08);
  const t = reducedMotion ? 0 : Math.max(0, Number.isFinite(timeSec) ? timeSec : 0);
  const cx = reducedMotion ? 0 : clamp(cursorX, -1, 1);
  const cy = reducedMotion ? 0 : clamp(cursorY, -1, 1);
  const s = clamp(scrollProgress, 0, 1);
  const pulse = clamp(pulseEnergy, 0, 2.5);

  const count = bodies.length;
  const next: FloatingBodyState[] = bodies.map((body) => ({
    ...body,
    position: { ...body.position },
    velocity: { ...body.velocity },
    proximityGlow: 0,
  }));

  if (reducedMotion) {
    for (let i = 0; i < count; i++) {
      const b = next[i];
      b.position.x = b.base.x;
      b.position.y = b.base.y - s * b.layerDepth * 1.25;
      b.position.z = b.base.z;
      b.velocity.x = 0;
      b.velocity.y = 0;
      b.velocity.z = 0;
    }
    return next;
  }

  // Spring attraction toward independently drifting anchor + soft cursor & pulse reaction
  for (let i = 0; i < count; i++) {
    const b = next[i];
    const targetX =
      b.base.x +
      Math.sin(t * b.driftFreq.x + b.phase) * b.driftAmp.x +
      Math.cos(t * b.driftFreq.z * 0.7 + b.phase * 1.3) * 0.18 +
      cx * b.layerDepth * 0.42;
    const targetY =
      b.base.y +
      Math.cos(t * b.driftFreq.y + b.phase * 0.85) * b.driftAmp.y -
      s * b.layerDepth * 1.45 +
      cy * b.layerDepth * 0.28;
    const targetZ =
      b.base.z +
      Math.sin(t * b.driftFreq.z + b.phase * 1.6) * b.driftAmp.z;

    const springK = 1.9;
    let ax = (targetX - b.position.x) * springK;
    let ay = (targetY - b.position.y) * springK;
    let az = (targetZ - b.position.z) * springK;

    if (pulse > 0.01) {
      const distFromOrigin = Math.hypot(b.position.x - 2.6, b.position.y, b.position.z + 4.5) + 0.5;
      const radialBoost = (pulse * 0.65) / (1 + distFromOrigin * 0.35);
      ax += ((b.position.x - 2.6) / distFromOrigin) * radialBoost;
      ay += (b.position.y / distFromOrigin) * radialBoost;
      az += ((b.position.z + 4.5) / distFromOrigin) * radialBoost;
    }

    b.velocity.x += ax * safeDt;
    b.velocity.y += ay * safeDt;
    b.velocity.z += az * safeDt;
  }

  // Smooth organic pairwise repulsion & gentle swirl coupling between nearby bodies
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      const a = next[i];
      const b = next[j];
      const dx = b.position.x - a.position.x;
      const dy = b.position.y - a.position.y;
      const dz = b.position.z - a.position.z;
      const distSq = dx * dx + dy * dy + dz * dz;
      const interactionRange = (a.radius + b.radius) * 3.8 + 1.1;

      if (distSq > 0.0001 && distSq < interactionRange * interactionRange) {
        const dist = Math.sqrt(distSq);
        const closeness = 1 - dist / interactionRange;
        const smoothForce = closeness * closeness * 2.15;
        const nx = dx / dist;
        const ny = dy / dist;
        const nz = dz / dist;

        // Soft radial separation + subtle orthogonal orbital swirl
        const swirl = closeness * 0.38;
        const fx = (nx * smoothForce - ny * swirl) * safeDt;
        const fy = (ny * smoothForce + nx * swirl) * safeDt;
        const fz = nz * smoothForce * safeDt;

        a.velocity.x -= fx;
        a.velocity.y -= fy;
        a.velocity.z -= fz;
        b.velocity.x += fx;
        b.velocity.y += fy;
        b.velocity.z += fz;

        a.proximityGlow = Math.min(1, a.proximityGlow + closeness * 0.75);
        b.proximityGlow = Math.min(1, b.proximityGlow + closeness * 0.75);
      }
    }
  }

  // Exponential viscous damping keeps motion liquid, slow, and strictly bounded
  const damping = Math.exp(-2.6 * safeDt);
  const maxSpeed = 2.4;

  for (let i = 0; i < count; i++) {
    const b = next[i];
    b.velocity.x *= damping;
    b.velocity.y *= damping;
    b.velocity.z *= damping;

    const speed = Math.hypot(b.velocity.x, b.velocity.y, b.velocity.z);
    if (speed > maxSpeed) {
      const scale = maxSpeed / speed;
      b.velocity.x *= scale;
      b.velocity.y *= scale;
      b.velocity.z *= scale;
    }

    b.position.x += b.velocity.x * safeDt;
    b.position.y += b.velocity.y * safeDt;
    b.position.z += b.velocity.z * safeDt;
  }

  return next;
}
