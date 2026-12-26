import { describe, expect, it } from 'vitest';
import { LEVEL_THREE_CONFIG } from '../../src/levels/level-03-sleep/config';
import {
  canSkipSleepAttempt,
  getDarkCircleAlpha,
  getEyeFrameIndex,
  getSleepClosureRate,
  getSleepStage,
} from '../../src/levels/level-03-sleep/mechanics';

describe('level-03-sleep mechanics', () => {
  it('黑眼圈阶段按配置间隔提高，并在上限停止', () => {
    const config = LEVEL_THREE_CONFIG.closure;
    expect(getSleepStage(0, config)).toBe(0);
    expect(getSleepStage(config.stageIntervalMs - 1, config)).toBe(0);
    expect(getSleepStage(config.stageIntervalMs, config)).toBe(1);
    expect(getSleepStage(60_000, config)).toBe(config.maxStage);
  });

  it('闭眼速度随黑眼圈阶段提高', () => {
    const config = LEVEL_THREE_CONFIG.closure;
    expect(getSleepClosureRate(0, config)).toBe(config.initialRatePerSecond);
    expect(getSleepClosureRate(10_000, config)).toBe(
      config.initialRatePerSecond + config.rateIncreasePerStage * 2,
    );
  });

  it('黑眼圈透明度随阶段加深', () => {
    expect(getDarkCircleAlpha(0, 6)).toBeLessThan(getDarkCircleAlpha(4, 6));
  });

  it('眼睛闭合进度映射到首尾正确的状态帧', () => {
    expect(getEyeFrameIndex(0, 8)).toBe(0);
    expect(getEyeFrameIndex(0.5, 8)).toBe(4);
    expect(getEyeFrameIndex(1, 8)).toBe(7);
  });

  it('只有坚持达到 15 秒后，最终闭眼才允许跳过', () => {
    expect(canSkipSleepAttempt(14_999, LEVEL_THREE_CONFIG.targetHoldMs)).toBe(false);
    expect(canSkipSleepAttempt(15_000, LEVEL_THREE_CONFIG.targetHoldMs)).toBe(true);
  });
});
