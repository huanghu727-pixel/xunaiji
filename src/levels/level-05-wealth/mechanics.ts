export interface WealthStats {
  readonly debt: number;
  readonly life: number;
}

export interface WealthRules {
  readonly debtDecayPerSecond: number;
  readonly lifeDecayPerSecond: number;
  readonly purchaseDebtGain: number;
  readonly purchaseLifeGain: number;
  readonly debtFailureThreshold: number;
  readonly lifeFailureThreshold: number;
}

export function advanceWealthDecay(
  stats: WealthStats,
  rules: WealthRules,
  deltaMs: number,
): WealthStats {
  const seconds = Math.max(0, deltaMs) / 1_000;
  return {
    debt: stats.debt - rules.debtDecayPerSecond * seconds,
    life: stats.life - rules.lifeDecayPerSecond * seconds,
  };
}

export function applyPurchase(stats: WealthStats, rules: WealthRules): WealthStats {
  return {
    debt: stats.debt + rules.purchaseDebtGain,
    life: stats.life + rules.purchaseLifeGain,
  };
}

export function hasWealthFailed(stats: WealthStats, rules: WealthRules): boolean {
  return (
    stats.debt >= rules.debtFailureThreshold ||
    stats.life <= rules.lifeFailureThreshold
  );
}

export function isWealthSafe(stats: WealthStats, rules: WealthRules): boolean {
  return !hasWealthFailed(stats, rules);
}