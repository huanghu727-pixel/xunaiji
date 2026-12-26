export function getFileGrowthPerSecond(
  height: number,
  baseRate: number,
  zeroMultiplier: number,
): number {
  return height <= 0 ? baseRate * zeroMultiplier : baseRate;
}

export function applyWork(height: number, workStep: number): number {
  return Math.max(0, height - Math.max(0, workStep));
}

export function isOverSafetyLine(height: number, safetyLine: number): boolean {
  return height > safetyLine;
}

export function advanceSurvivalHold(
  currentHoldMs: number,
  isUnderSafetyLine: boolean,
  deltaMs: number,
): number {
  return isUnderSafetyLine ? currentHoldMs + Math.max(0, deltaMs) : currentHoldMs;
}

export function getNormalizedHeight(height: number): number {
  return Math.min(1, Math.max(0, height));
}
