import { describe, expect, it } from 'vitest';
import { LEVEL_SIX_CONFIG } from '../../src/levels/level-06-racing/config';
import {
  advanceRaceProgress,
  advanceRaceSpeed,
  getFinishLineY,
} from '../../src/levels/level-06-racing/mechanics';

describe('level-06-racing mechanics', () => {
  it('按住加速提升速度但不超过上限，松开后回落到基础速度', () => {
    expect(advanceRaceSpeed(3, true, 1_000, LEVEL_SIX_CONFIG.speed)).toBe(8);
    expect(advanceRaceSpeed(5, false, 1_000, LEVEL_SIX_CONFIG.speed)).toBe(4.2);
    expect(advanceRaceSpeed(3, false, 1_000, LEVEL_SIX_CONFIG.speed)).toBe(3);
  });

  it('进度按当前速度累计', () => {
    expect(advanceRaceProgress(10, 5, 2_000)).toBe(20);
  });

  it('终点线只在接近终点后出现并移动到玩家处', () => {
    expect(
      getFinishLineY(0.5, LEVEL_SIX_CONFIG.finish.revealAtProgress, -120, 620),
    ).toBeNull();
    expect(
      getFinishLineY(1, LEVEL_SIX_CONFIG.finish.revealAtProgress, -120, 620),
    ).toBe(620);
  });
});