import { describe, expect, it } from 'vitest';
import { HAUNTED_MAP, LEVEL_SEVEN_CONFIG } from '../../src/levels/level-07-haunted-house/config';
import {
  drainCourage,
  getDistance,
  getGhostPosition,
  isWall,
} from '../../src/levels/level-07-haunted-house/mechanics';

describe('level-07-haunted-house mechanics', () => {
  it('固定迷宫能区分墙与开放通道', () => {
    expect(isWall(HAUNTED_MAP, 1.5, 1.5)).toBe(false);
    expect(isWall(HAUNTED_MAP, 0.5, 1.5)).toBe(true);
    expect(isWall(HAUNTED_MAP, 6.5, 6.5)).toBe(false);
  });

  it('幽灵在限定水平范围内按时间巡逻', () => {
    const ghost = LEVEL_SEVEN_CONFIG.ghosts[0];
    if (!ghost) throw new Error('缺少测试幽灵配置。');
    const start = getGhostPosition(ghost, 0);
    const later = getGhostPosition(ghost, 2);
    expect(Math.abs(start.y - ghost.centerY)).toBeLessThan(0.001);
    expect(getDistance(start, later)).toBeGreaterThan(0);
    expect(Math.abs(later.x - ghost.centerX)).toBeLessThanOrEqual(ghost.amplitude + 0.001);
  });

  it('勇气不会降到零以下', () => {
    expect(drainCourage(10, 18)).toBe(0);
  });
});