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

export interface StaminaDrainProgression {
  readonly firstAttemptDrainPerSecond: number;
  readonly drainReductionPerFailure: number;
  readonly minimumBaseDrainPerSecond: number;
  readonly drainIncreasePerSecond: number;
}

/** 失败次数降低基础流失速度，单次挑战内流失速度仍随时间持续加快。 */
export function getStaminaDrainPerSecond(
  failureCount: number,
  elapsedMs: number,
  config: StaminaDrainProgression,
): number {
  const baseDrain = Math.max(
    config.minimumBaseDrainPerSecond,
    config.firstAttemptDrainPerSecond -
      Math.max(0, failureCount) * config.drainReductionPerFailure,
  );
  const elapsedSeconds = Math.max(0, elapsedMs) / 1_000;
  return baseDrain + elapsedSeconds * config.drainIncreasePerSecond;
}