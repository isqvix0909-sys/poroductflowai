export const SPRING_MAGNETIC = { stiffness: 260, damping: 18, mass: 0.55 } as const;
export const SPRING_CARD = { stiffness: 300, damping: 26, mass: 0.7 } as const;
export const SPRING_DRAWER = { stiffness: 320, damping: 29, mass: 0.8 } as const;
export const SPRING_INDICATOR = { stiffness: 360, damping: 30, mass: 0.65 } as const;
export const SPRING_TILT = { stiffness: 220, damping: 24, mass: 0.6 } as const;

export function computeMagneticPull(
  dx: number,
  dy: number,
  radius: number,
  maxOffset: number,
): { x: number; y: number } {
  const distance = Math.hypot(dx, dy);
  if (radius <= 0 || distance === 0 || distance >= radius) {
    return { x: 0, y: 0 };
  }
  const normalized = 1 - distance / radius;
  const pull = normalized * normalized * (3 - 2 * normalized);
  const scale = (pull * maxOffset) / distance;
  return {
    x: dx * scale,
    y: dy * scale,
  };
}

export function clampVelocity(velocity: number, limit = 1): number {
  if (!Number.isFinite(velocity)) return 0;
  return Math.max(-limit, Math.min(limit, velocity));
}

export function computeCardTilt(
  relX: number,
  relY: number,
  width: number,
  height: number,
  maxDeg = 2.2,
): { rotateX: number; rotateY: number; nx: number; ny: number } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { rotateX: 0, rotateY: 0, nx: 0, ny: 0 };
  }
  const nx = Math.max(-1, Math.min(1, (relX / width - 0.5) * 2));
  const ny = Math.max(-1, Math.min(1, (relY / height - 0.5) * 2));
  return {
    rotateX: -ny * maxDeg || 0,
    rotateY: nx * maxDeg || 0,
    nx,
    ny,
  };
}
