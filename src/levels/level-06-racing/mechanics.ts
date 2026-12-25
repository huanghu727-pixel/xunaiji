export interface SpeedConfig {
  readonly base: number;
  readonly max: number;
  readonly accelerationPerSecond: number;
  readonly dragPerSecond: number;
}

export function advanceRaceSpeed(
  currentSpeed: number,
  accelerating: boolean,
  deltaMs: number,
  config: SpeedConfig,
): number {
  const seconds = Math.max(0, deltaMs) / 1_000;
  if (accelerating) {
    return Math.min(config.max, currentSpeed + config.accelerationPerSecond * seconds);
  }
  return Math.max(config.base, currentSpeed - config.dragPerSecond * seconds);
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