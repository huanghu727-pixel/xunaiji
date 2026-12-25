export type HeightStatus = 'safe' | 'too-low' | 'too-high' | 'failed';

export function getHeightStatus(
  height: number,
  safeMin: number,
  safeMax: number,
): HeightStatus {
  if (height < 0 || height > 1) {
    return 'failed';
  }
  if (height < safeMin) {
    return 'too-low';
  }
  if (height > safeMax) {
    return 'too-high';
  }
  return 'safe';
}

export function advanceSafeHold(
  currentHoldMs: number,
  isSafe: boolean,
  deltaMs: number,
): number {
  return isSafe ? currentHoldMs + Math.max(0, deltaMs) : 0;
}

export function getNormalizedHeight(height: number): number {
  return Math.min(1, Math.max(0, height));
}