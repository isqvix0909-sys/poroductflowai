export interface Point2D {
  x: number;
  y: number;
}

export interface CubicCurve {
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  p3: Point2D;
}

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

// Smooth organic spring-like deceleration easing (non-linear, zero snap, soft landing)
export function easeOrganicTravel(t: number): number {
  const x = clamp01(t);
  if (x === 0 || x === 1) return x;
  // Asymmetric ease-in-out quintic with silky settling tail
  return x < 0.36
    ? 6.1 * x * x * x * (1 - 0.35 * x)
    : 1 - Math.pow(1 - x, 3.6) * 1.18 * (1 - 0.15 * x);
}

export function computeTravelDurationMs(from: Point2D, to: Point2D): number {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  if (dist < 1) return 700;
  // Maps short adjacent hops (~250px -> ~760ms) up to full-span jumps (~1000px -> ~1120ms)
  const normalized = Math.min(1, dist / 1050);
  return Math.round(720 + normalized * 420);
}

// Builds a smooth curved organic Bézier trajectory between any live start coordinate and target node
export function buildOrganicTravelCurve(
  from: Point2D,
  to: Point2D,
  archBias = 1,
): CubicCurve {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 1) {
    return { p0: from, p1: from, p2: to, p3: to };
  }

  // Unit perpendicular vector so long jumps gently arc like a living synaptic pathway
  const nx = -dy / dist;
  const ny = dx / dist;
  const directionSign = dx >= 0 ? -1 : 1;
  const lift = Math.min(72, Math.max(24, dist * 0.14)) * directionSign * archBias;

  return {
    p0: { x: from.x, y: from.y },
    p1: {
      x: from.x + dx * 0.32 + nx * lift,
      y: from.y + dy * 0.32 + ny * lift,
    },
    p2: {
      x: from.x + dx * 0.72 + nx * lift * 0.62,
      y: from.y + dy * 0.72 + ny * lift * 0.62,
    },
    p3: { x: to.x, y: to.y },
  };
}

export function sampleCubicBezier(curve: CubicCurve, t: number): Point2D {
  const u = clamp01(t);
  const inv = 1 - u;
  const inv2 = inv * inv;
  const inv3 = inv2 * inv;
  const u2 = u * u;
  const u3 = u2 * u;

  return {
    x:
      inv3 * curve.p0.x +
      3 * inv2 * u * curve.p1.x +
      3 * inv * u2 * curve.p2.x +
      u3 * curve.p3.x,
    y:
      inv3 * curve.p0.y +
      3 * inv2 * u * curve.p1.y +
      3 * inv * u2 * curve.p2.y +
      u3 * curve.p3.y,
  };
}

export function curveToSvgPath(curve: CubicCurve): string {
  const f = (n: number) => n.toFixed(1);
  return `M ${f(curve.p0.x)} ${f(curve.p0.y)} C ${f(curve.p1.x)} ${f(curve.p1.y)}, ${f(curve.p2.x)} ${f(curve.p2.y)}, ${f(curve.p3.x)} ${f(curve.p3.y)}`;
}

// Generates a smooth luminous SVG trail behind the moving particle, tapering naturally on launch and arrival
export function sampleCurveTrail(
  curve: CubicCurve,
  headT: number,
  trailSpan = 0.28,
  steps = 12,
): string {
  const clampedHead = clamp01(headT);
  if (clampedHead <= 0.005) return '';

  // Tail tapers out cleanly as particle settles at target
  const arrivalShrink = clampedHead > 0.82 ? 1 - (clampedHead - 0.82) / 0.18 : 1;
  const effectiveSpan = trailSpan * Math.max(0, arrivalShrink);
  if (effectiveSpan <= 0.004) return '';

  const startT = Math.max(0, clampedHead - effectiveSpan);
  const parts: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const sampleT = startT + ((clampedHead - startT) * i) / steps;
    const pt = sampleCubicBezier(curve, sampleT);
    parts.push(`${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
  }

  return parts.join(' ');
}

// Builds dynamically cursor-warped organic Bézier segment paths connecting sequential workflow nodes
export function buildDeformedSegmentPath(
  a: Point2D,
  b: Point2D,
  cursorSvg: Point2D | null,
  activeInfluence: Point2D | null,
): string {
  const dx = b.x - a.x;
  const midX = (a.x + b.x) * 0.5;
  const midY = (a.y + b.y) * 0.5;

  let c1x = a.x + dx * 0.42;
  let c1y = a.y;
  let c2x = b.x - dx * 0.42;
  let c2y = b.y;

  // Subtle organic bend toward cursor without aggressive distortion
  if (cursorSvg) {
    const dist = Math.hypot(cursorSvg.x - midX, cursorSvg.y - midY);
    if (dist < 240) {
      const weight = Math.pow(1 - dist / 240, 2) * 0.16;
      c1x += (cursorSvg.x - c1x) * weight;
      c1y += (cursorSvg.y - c1y) * weight;
      c2x += (cursorSvg.x - c2x) * weight;
      c2y += (cursorSvg.y - c2y) * weight;
    }
  }

  // Subtle spatial deflection as the luminous particle passes nearby
  if (activeInfluence) {
    const pDist = Math.hypot(activeInfluence.x - midX, activeInfluence.y - midY);
    if (pDist < 210) {
      const pull = Math.pow(1 - pDist / 210, 2) * 0.14;
      c1y += (activeInfluence.y - c1y) * pull;
      c2y += (activeInfluence.y - c2y) * pull;
    }
  }

  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

// Computes luminous wave highlight intensity [0..1] for each node during arrival ripple or workflow launch wave
export function computeWaveHighlight(
  nodePosition: number,
  waveFront: number,
  spread = 0.85,
): number {
  const d = Math.abs(nodePosition - waveFront);
  if (d >= spread) return 0;
  const n = 1 - d / spread;
  return n * n * (3 - 2 * n);
}
