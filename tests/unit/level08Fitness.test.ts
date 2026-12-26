import { describe, expect, it } from 'vitest';
import { LEVEL_EIGHT_CONFIG } from '../../src/levels/level-08-fitness/config';
import {
  advanceStamina,
  getStrainLevel,
  hasStaminaFailed,
  restoreStamina,
} from '../../src/levels/level-08-fitness/mechanics';

describe('level-08-fitness mechanics', () => {
  it('体力会持续下降，点击会恢复但不超过上限', () => {
    expect(advanceStamina(50, 1_000, 16)).toBe(34);
    expect(restoreStamina(94, 8, 100)).toBe(100);
  });

  it('体力归零会触发失败', () => {
    expect(hasStaminaFailed(0.01)).toBe(false);
    expect(hasStaminaFailed(0)).toBe(true);
    expect(LEVEL_EIGHT_CONFIG.durationMs).toBe(10_000);
  });

  it('体力越低，动画紧张度越高且不会越界', () => {
    expect(getStrainLevel(100, 100)).toBe(0);
    expect(getStrainLevel(25, 100)).toBe(0.75);
    expect(getStrainLevel(-10, 100)).toBe(1);
    expect(getStrainLevel(10, 0)).toBe(1);
  });
});
