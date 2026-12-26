export interface DebtRules {
  readonly debtDecayPerSecond: number;
  readonly purchaseDebtGain: number;
  readonly debtLimit: number;
}

export function advanceDebtDecay(
  debt: number,
  rules: DebtRules,
  deltaMs: number,
): number {
  return Math.max(0, debt - rules.debtDecayPerSecond * (Math.max(0, deltaMs) / 1_000));
}

export function applyPurchase(debt: number, debtGain: number): number {
  return debt + Math.max(0, debtGain);
}

export function hasDebtFailed(debt: number, debtLimit: number): boolean {
  return debt >= debtLimit;
}

export function getDebtRatio(debt: number, displayMax: number): number {
  return Math.min(1, Math.max(0, debt / displayMax));
}

export interface HealthRules {
  readonly drainPerSecond: number;
}

export function advanceHealth(
  current: number,
  rules: HealthRules,
  deltaMs: number,
): number {
  return Math.max(
    0,
    current - rules.drainPerSecond * (Math.max(0, deltaMs) / 1_000),
  );
}

export function restoreHealth(current: number, amount: number, max: number): number {
  return Math.min(Math.max(0, max), current + Math.max(0, amount));
}

export function hasHealthFailed(current: number): boolean {
  return current <= 0;
}

export function getHealthRatio(current: number, max: number): number {
  if (max <= 0) return 0;
  return Math.min(1, Math.max(0, current / max));
}
