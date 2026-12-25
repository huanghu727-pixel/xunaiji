export function advanceTremor(
  current: number,
  deltaMs: number,
  growthPerSecond: number,
  failureThreshold: number,
): number {
  return Math.min(
    failureThreshold + 1,
    current + growthPerSecond * (Math.max(0, deltaMs) / 1_000),
  );
}

export function reduceTremor(current: number, amount: number): number {
  return Math.max(0, current - Math.max(0, amount));
}

export function hasFitnessFailed(current: number, failureThreshold: number): boolean {
  return current >= failureThreshold;
}