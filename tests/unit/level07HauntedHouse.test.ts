import { describe, expect, it } from 'vitest';
import { HAUNTED_MAP, LEVEL_SEVEN_CONFIG } from '../../src/levels/level-07-haunted-house/config';
import {
  drainCourage,
  getDistance,
  getAngleFromDrag,
  getGhostPosition,
  getWallTextureU,
  isWall,
} from '../../src/levels/level-07-haunted-house/mechanics';

describe('level-07-haunted-house mechanics', () => {
  it('固定迷宫能区分墙与开放通道', () => {
    expect(isWall(HAUNTED_MAP, 1.5, 1.5)).toBe(false);
    expect(isWall(HAUNTED_MAP, 0.5, 1.5)).toBe(true);
    expect(isWall(HAUNTED_MAP, 6.5, 6.5)).toBe(false);
    expect(isWall(HAUNTED_MAP, 6.5, 2.5)).toBe(true);
    expect(isWall(HAUNTED_MAP, 1.5, 6.5)).toBe(false);
    expect(isWall(HAUNTED_MAP, 1.5, 7.5)).toBe(false);
    expect(isWall(HAUNTED_MAP, 2.5, 7.5)).toBe(false);
    expect(isWall(HAUNTED_MAP, 3.5, 7.5)).toBe(false);
    expect(isWall(HAUNTED_MAP, 3.5, 8.5)).toBe(true);
    expect(HAUNTED_MAP).toHaveLength(9);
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

  it('鼠标拖动会根据水平距离连续改变朝向', () => {
    expect(getAngleFromDrag(0, 640, 740, 0.006)).toBeCloseTo(0.6);
    expect(getAngleFromDrag(1, 640, 540, 0.006)).toBeCloseTo(0.4);
  });

  it('勇气不会降到零以下', () => {
    expect(drainCourage(10, 18)).toBe(0);
  });

  it('墙面纹理坐标按命中位置采样并保持方向与边界稳定', () => {
    const player = { x: 1.5, y: 1.5 };

    expect(getWallTextureU(player, 0, 1, 0.25, 0)).toBeCloseTo(0.75);
    expect(getWallTextureU(player, 1, 1, 0.25, 0)).toBeCloseTo(0.25);
    expect(getWallTextureU(player, 1, 0, 0.25, 1)).toBeCloseTo(0.75);
    expect(getWallTextureU({ x: 1.5, y: 1.25 }, 1, -1, 0.25, 1)).toBeCloseTo(0.25);

    const edge = getWallTextureU(player, 1, 0, 0.5, 1);
    expect(edge).toBeGreaterThanOrEqual(0);
    expect(edge).toBeLessThan(1);
  });
});