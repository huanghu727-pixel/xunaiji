export interface GhostConfig {
  readonly id: string;
  readonly centerX: number;
  readonly centerY: number;
  readonly amplitude: number;
  readonly speed: number;
  readonly phase: number;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

export function isWall(map: readonly string[], x: number, y: number): boolean {
  const cellX = Math.floor(x);
  const cellY = Math.floor(y);
  if (cellY < 0 || cellY >= map.length || cellX < 0) {
    return true;
  }
  const row = map[cellY];
  return row?.[cellX] !== '0';
}

export function getGhostPosition(ghost: GhostConfig, elapsedSeconds: number): Point {
  const offset = Math.sin(elapsedSeconds * ghost.speed + ghost.phase) * ghost.amplitude;
  return {
    x: ghost.centerX + offset,
    y: ghost.centerY,
  };
}

export function getDistance(left: Point, right: Point): number {
  return Math.hypot(left.x - right.x, left.y - right.y);
}

export function drainCourage(current: number, amount: number): number {
  return Math.max(0, current - Math.max(0, amount));
}