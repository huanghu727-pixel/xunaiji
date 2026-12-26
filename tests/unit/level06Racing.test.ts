import { describe, expect, it } from 'vitest';
import { LEVEL_SIX_CONFIG } from '../../src/levels/level-06-racing/config';
import {
  advanceRaceProgress,
  advanceRaceSpeed,
  getFinishLineY,
  getRacePaceMultiplier,
  getTrafficSpawnInterval,
} from '../../src/levels/level-06-racing/mechanics';

describe('level-06-racing mechanics', () => {
  it('车辆即使不按键也会自动提速，按键会额外加速', () => {
    expect(advanceRaceSpeed(3, false, 1_000, LEVEL_SIX_CONFIG.speed)).toBeCloseTo(3.06);
    expect(advanceRaceSpeed(3, true, 1_000, LEVEL_SIX_CONFIG.speed)).toBe(9);
  });

  it('进度按当前速度累计', () => {
    expect(advanceRaceProgress(10, 5, 2_000)).toBe(20);
  });

  it('车流生成间隔持续缩短并保留下限', () => {
    const config = LEVEL_SIX_CONFIG.road;
    expect(
      getTrafficSpawnInterval(
        config.trafficSpawnIntervalMs,
        config.minimumTrafficSpawnIntervalMs,
        config.trafficSpawnDecreasePerSecond,
        0,
      ),
    ).toBe(config.trafficSpawnIntervalMs);
    expect(
      getTrafficSpawnInterval(
        config.trafficSpawnIntervalMs,
        config.minimumTrafficSpawnIntervalMs,
        config.trafficSpawnDecreasePerSecond,
        10_000,
      ),
    ).toBeLessThan(config.trafficSpawnIntervalMs);
    expect(
      getTrafficSpawnInterval(
        config.trafficSpawnIntervalMs,
        config.minimumTrafficSpawnIntervalMs,
        config.trafficSpawnDecreasePerSecond,
        60_000,
      ),
    ).toBe(config.minimumTrafficSpawnIntervalMs);
  });

  it('车流节奏倍率随时间持续提高', () => {
    expect(getRacePaceMultiplier(0, 0.02)).toBe(1);
    expect(getRacePaceMultiplier(10_000, 0.02)).toBeCloseTo(1.2);
  });

  it('终点线只在接近终点后出现并移动到玩家处', () => {
    expect(getFinishLineY(0.5, LEVEL_SIX_CONFIG.finish.revealAtProgress, -120, 620)).toBeNull();
    expect(getFinishLineY(1, LEVEL_SIX_CONFIG.finish.revealAtProgress, -120, 620)).toBe(620);
  });
});
