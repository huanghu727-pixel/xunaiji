import { describe, expect, it } from 'vitest';
import { LEVEL_FIVE_CONFIG } from '../../src/levels/level-05-wealth/config';
import {
  advanceWealthDecay,
  applyPurchase,
  hasWealthFailed,
  isWealthSafe,
} from '../../src/levels/level-05-wealth/mechanics';

describe('level-05-wealth mechanics', () => {
  it('自动衰减与购买同时作用于独立数值', () => {
    const decayed = advanceWealthDecay(
      { debt: 20, life: 45 },
      LEVEL_FIVE_CONFIG.stats,
      1_000,
    );
    expect(decayed).toEqual({ debt: 18, life: 41 });
    expect(applyPurchase(decayed, LEVEL_FIVE_CONFIG.stats)).toEqual({
      debt: 30,
      life: 53,
    });
  });

  it('负债达到上限或生命降到下限都会失败', () => {
    expect(hasWealthFailed({ debt: 100, life: 10 }, LEVEL_FIVE_CONFIG.stats)).toBe(true);
    expect(hasWealthFailed({ debt: 50, life: 0 }, LEVEL_FIVE_CONFIG.stats)).toBe(true);
    expect(isWealthSafe({ debt: 99.9, life: 0.1 }, LEVEL_FIVE_CONFIG.stats)).toBe(true);
  });
});