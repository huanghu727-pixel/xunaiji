import { describe, expect, it } from 'vitest';
import { LEVEL_FOUR_CONFIG } from '../../src/levels/level-04-performance/config';
import {
  advanceSafeHold,
  getHeightStatus,
  getNormalizedHeight,
} from '../../src/levels/level-04-performance/mechanics';

describe('level-04-performance mechanics', () => {
  it('安全区边界与上下失败边界明确', () => {
    const { safeMin, safeMax } = LEVEL_FOUR_CONFIG.stack;
    expect(getHeightStatus(-0.01, safeMin, safeMax)).toBe('failed');
    expect(getHeightStatus(1.01, safeMin, safeMax)).toBe('failed');
    expect(getHeightStatus(safeMin - 0.01, safeMin, safeMax)).toBe('too-low');
    expect(getHeightStatus(safeMin, safeMin, safeMax)).toBe('safe');
    expect(getHeightStatus(safeMax, safeMin, safeMax)).toBe('safe');
    expect(getHeightStatus(safeMax + 0.01, safeMin, safeMax)).toBe('too-high');
  });

  it('连续安全计时只在安全区增长，离开后清零', () => {
    expect(advanceSafeHold(1_000, true, 500)).toBe(1_500);
    expect(advanceSafeHold(1_500, false, 500)).toBe(0);
  });

  it('视觉高度归一化但不改变真实越界状态', () => {
    expect(getNormalizedHeight(-0.2)).toBe(0);
    expect(getNormalizedHeight(1.2)).toBe(1);
    expect(getHeightStatus(-0.2, 0.35, 0.75)).toBe('failed');
  });
});