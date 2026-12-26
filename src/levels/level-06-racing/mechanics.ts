export interface SpeedConfig {
  readonly minimum: number;
  readonly base: number;
  readonly max: number;
  readonly autoAccelerationPerSecond: number;
  readonly accelerationPerSecond: number;
}

export function advanceRaceSpeed(
  currentSpeed: number,
  accelerating: boolean,
  deltaMs: number,
  config: SpeedConfig,
): number {
  const seconds = Math.max(0, deltaMs) / 1_000;
  const automaticSpeed = Math.min(
    config.max,
    currentSpeed + config.autoAccelerationPerSecond * seconds,
  );
  const nextSpeed = accelerating
    ? automaticSpeed + config.accelerationPerSecond * seconds
    : automaticSpeed;
  return Math.min(config.max, Math.max(config.minimum, nextSpeed));
}

export function advanceRaceProgress(
  progress: number,
  speed: number,
  deltaMs: number,
): number {
  return progress + speed * (Math.max(0, deltaMs) / 1_000);
}

export function getFinishLineY(
  progress: number,
  revealAtProgress: number,
  startY: number,
  endY: number,
): number | null {
  if (progress < revealAtProgress) {
    return null;
  }
  const ratio = Math.min(1, (progress - revealAtProgress) / (1 - revealAtProgress));
  return startY + (endY - startY) * ratio;
}

/** 车流生成间隔随时间持续缩短，直至达到配置下限。 */
export function getTrafficSpawnInterval(
  baseIntervalMs: number,
  minimumIntervalMs: number,
  decreasePerSecond: number,
  elapsedMs: number,
): number {
  const elapsedSeconds = Math.max(0, elapsedMs) / 1_000;
  return Math.max(
    Math.max(1, minimumIntervalMs),
    baseIntervalMs - Math.max(0, decreasePerSecond) * elapsedSeconds,
  );
}

/** 车流节奏倍率随时间持续提升，用于加快车辆相对下移速度。 */
export function getRacePaceMultiplier(
  elapsedMs: number,
  increasePerSecond: number,
): number {
  return 1 + Math.max(0, elapsedMs) / 1_000 * Math.max(0, increasePerSecond);
}
