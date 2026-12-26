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

export function getAngleFromDrag(
  startAngle: number,
  startX: number,
  currentX: number,
  radiansPerPixel: number,
): number {
  return startAngle + (currentX - startX) * radiansPerPixel;
}

export function getWallTextureU(
  player: Point,
  rayDirX: number,
  rayDirY: number,
  distance: number,
  side: 0 | 1,
): number {
  const wallCoordinate = side === 0
    ? player.y + distance * rayDirY
    : player.x + distance * rayDirX;
  let textureU = wallCoordinate - Math.floor(wallCoordinate);

  // Keep wall texture orientation stable when the same face is viewed from either side.
  if ((side === 0 && rayDirX > 0) || (side === 1 && rayDirY < 0)) {
    textureU = 1 - textureU;
  }

  return Math.min(0.999999, Math.max(0, textureU));
}
