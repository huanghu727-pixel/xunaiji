export interface SleepRateConfig {
  readonly initialRatePerSecond: number;
  readonly rateIncreasePerStage: number;
  readonly stageIntervalMs: number;
  readonly maxStage: number;
}

export function getSleepStage(elapsedMs: number, config: SleepRateConfig): number {
  return Math.min(config.maxStage, Math.floor(Math.max(0, elapsedMs) / config.stageIntervalMs));
}

export function getSleepClosureRate(
  elapsedMs: number,
  config: SleepRateConfig,
): number {
  return config.initialRatePerSecond + getSleepStage(elapsedMs, config) * config.rateIncreasePerStage;
}

export function getDarkCircleAlpha(stage: number, maxStage: number): number {
  if (maxStage <= 0) {
    return 0;
  }
  return Math.min(0.88, 0.12 + (stage / maxStage) * 0.68);
}
export function canSkipSleepAttempt(elapsedMs: number, targetHoldMs: number): boolean {
  return elapsedMs >= targetHoldMs;
}
export function getEyeFrameIndex(closure: number, frameCount: number): number {
  if (frameCount <= 1) {
    return 0;
  }
  const normalized = Math.min(1, Math.max(0, closure));
  return Math.min(frameCount - 1, Math.floor(normalized * frameCount));
}
