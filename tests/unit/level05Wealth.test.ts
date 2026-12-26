import { describe, expect, it } from 'vitest';
import { LEVEL_FIVE_CONFIG } from '../../src/levels/level-05-wealth/config';
import {
  advanceDebtDecay,
  advanceHealth,
  applyPurchase,
  getDebtRatio,
  getHealthRatio,
  hasDebtFailed,
  hasHealthFailed,
  restoreHealth,
} from '../../src/levels/level-05-wealth/mechanics';

describe('level-05-wealth mechanics', () => {
  it('负债随时间下降，购买会增加负债', () => {
    const decayed = advanceDebtDecay(12, LEVEL_FIVE_CONFIG.stats, 1_000);
    expect(decayed).toBeCloseTo(10.2);
    expect(applyPurchase(decayed, LEVEL_FIVE_CONFIG.stats.purchaseDebtGain)).toBeCloseTo(16.2);
  });

  it('负债达到 20 即失败，低于 20 才安全', () => {
    expect(hasDebtFailed(19.99, LEVEL_FIVE_CONFIG.stats.debtLimit)).toBe(false);
    expect(hasDebtFailed(20, LEVEL_FIVE_CONFIG.stats.debtLimit)).toBe(true);
  });

  it('生命持续下降，购买可以恢复且不超过上限', () => {
    expect(advanceHealth(50, LEVEL_FIVE_CONFIG.health, 1_000)).toBe(44);
    expect(advanceHealth(2, LEVEL_FIVE_CONFIG.health, 1_000)).toBe(0);
    expect(restoreHealth(42, LEVEL_FIVE_CONFIG.health.purchaseHeal, 100)).toBe(60);
    expect(restoreHealth(95, LEVEL_FIVE_CONFIG.health.purchaseHeal, 100)).toBe(100);
  });

  it('生命归零立即失败，生命条比例不会越界', () => {
    expect(hasHealthFailed(0.01)).toBe(false);
    expect(hasHealthFailed(0)).toBe(true);
    expect(getHealthRatio(50, 100)).toBe(0.5);
    expect(getHealthRatio(-5, 100)).toBe(0);
    expect(getHealthRatio(120, 100)).toBe(1);
  });

  it('负债条比例使用独立显示上限', () => {
    expect(getDebtRatio(-1, 20)).toBe(0);
    expect(getDebtRatio(10, 20)).toBe(0.5);
    expect(getDebtRatio(30, 20)).toBe(1);
  });

  it('通关目标为连续安全保持 10 秒', () => {
    expect(LEVEL_FIVE_CONFIG.targetHoldMs).toBe(10_000);
  });
});
