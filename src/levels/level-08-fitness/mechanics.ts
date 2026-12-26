export function advanceStamina(
  current: number,
  deltaMs: number,
  drainPerSecond: number,
): number {
  return Math.max(0, current - Math.max(0, drainPerSecond) * (Math.max(0, deltaMs) / 1_000));
}

export function restoreStamina(current: number, amount: number, max: number): number {
  return Math.min(Math.max(0, max), current + Math.max(0, amount));
}

export function hasStaminaFailed(current: number): boolean {
  return current <= 0;
}

/** 0 = 体力充足，1 = 体力耗尽；用于统一驱动抖动、汗滴和红色警告。 */
export function getStrainLevel(current: number, max: number): number {
  if (max <= 0) {
    return 1;
  }
  return Math.min(1, Math.max(0, 1 - current / max));
}
