import { describe, expect, it } from 'vitest';
import { LEVEL_FOUR_CONFIG } from '../../src/levels/level-04-performance/config';
import {
  advanceSurvivalHold,
  applyWork,
  getFileGrowthPerSecond,
  getNormalizedHeight,
  isOverSafetyLine,
} from '../../src/levels/level-04-performance/mechanics';

describe('level-04-performance mechanics', () => {
  it('工作文件为零时进入加速增长', () => {
    const { growthPerSecond, zeroGrowthMultiplier } = LEVEL_FOUR_CONFIG.stack;
    expect(getFileGrowthPerSecond(0, growthPerSecond, zeroGrowthMultiplier)).toBe(
      growthPerSecond * zeroGrowthMultiplier,
    );
    expect(getFileGrowthPerSecond(0.2, growthPerSecond, zeroGrowthMultiplier)).toBe(
      growthPerSecond,
    );
  });

  it('做工作会减少文件但不会低于零', () => {
    expect(applyWork(0.5, 0.22)).toBeCloseTo(0.28);
    expect(applyWork(0.1, 0.22)).toBe(0);
  });

  it('安全线本身安全，超过后判定越线', () => {
    const line = LEVEL_FOUR_CONFIG.stack.safetyLine;
    expect(isOverSafetyLine(line, line)).toBe(false);
    expect(isOverSafetyLine(line + 0.01, line)).toBe(true);
  });

  it('低于安全线时持续累计 10 秒生存时间', () => {
    expect(advanceSurvivalHold(1_000, true, 500)).toBe(1_500);
    expect(advanceSurvivalHold(1_500, false, 500)).toBe(1_500);
    expect(LEVEL_FOUR_CONFIG.targetHoldMs).toBe(10_000);
  });

  it('视觉高度归一化不改变内部数值', () => {
    expect(getNormalizedHeight(-0.2)).toBe(0);
    expect(getNormalizedHeight(1.2)).toBe(1);
    expect(getNormalizedHeight(0.42)).toBe(0.42);
  });
});
