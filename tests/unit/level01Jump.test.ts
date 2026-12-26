import { describe, expect, it } from 'vitest';
import { LEVEL_ONE_CONFIG } from '../../src/levels/level-01-jump/config';
import {
  advanceJumpPractice,
  getJumpGuideStep,
  getJumpLevelFailureAction,
  type JumpPracticeState,
} from '../../src/levels/level-01-jump/mechanics';

describe('level-01-jump practice mechanics', () => {
  it('每两次按键提升一个单位，第二次立即生效', () => {
    let state: JumpPracticeState = {
      heightUnits: LEVEL_ONE_CONFIG.jumpPractice.initialHeightUnits,
      presses: 0,
    };

    state = advanceJumpPractice(
      state,
      LEVEL_ONE_CONFIG.jumpPractice.maxHeightUnits,
      LEVEL_ONE_CONFIG.jumpPractice.pressesPerUpgrade,
    );
    expect(state).toEqual({ heightUnits: 3, presses: 1 });

    state = advanceJumpPractice(
      state,
      LEVEL_ONE_CONFIG.jumpPractice.maxHeightUnits,
      LEVEL_ONE_CONFIG.jumpPractice.pressesPerUpgrade,
    );
    expect(state).toEqual({ heightUnits: 4, presses: 2 });
    expect(LEVEL_ONE_CONFIG.jumpPractice.pressesPerUpgrade).toBe(2);
  });

  it('伤痕满 3 时按跳跃能力决定必须重试或允许跳过', () => {
    expect(getJumpLevelFailureAction(2, 10, 3, 10)).toBe('none');
    expect(getJumpLevelFailureAction(3, 9, 3, 10)).toBe('retry');
    expect(getJumpLevelFailureAction(3, 10, 3, 10)).toBe('skip');
    expect(getJumpLevelFailureAction(4, 10, 3, 10)).toBe('skip');
  });

  it('练习高度封顶 10，高障碍仍为不可越过的 11', () => {
    let state: JumpPracticeState = {
      heightUnits: LEVEL_ONE_CONFIG.jumpPractice.initialHeightUnits,
      presses: 0,
    };

    for (let index = 0; index < 80; index += 1) {
      state = advanceJumpPractice(
        state,
        LEVEL_ONE_CONFIG.jumpPractice.maxHeightUnits,
        LEVEL_ONE_CONFIG.jumpPractice.pressesPerUpgrade,
      );
    }

    expect(state.heightUnits).toBe(LEVEL_ONE_CONFIG.jumpPractice.maxHeightUnits);
    expect(LEVEL_ONE_CONFIG.highObstacle.heightUnits).toBeGreaterThan(state.heightUnits);
    expect(LEVEL_ONE_CONFIG.highObstacle.heightUnits * LEVEL_ONE_CONFIG.logicalUnitPx).toBe(396);
  });

  it('关卡引导会按位置从移动、跳跃、练习切换到高墙，并在满级后提示上限', () => {
    const base = {
      jumpHeightUnits: LEVEL_ONE_CONFIG.jumpPractice.initialHeightUnits,
      maxHeightUnits: LEVEL_ONE_CONFIG.jumpPractice.maxHeightUnits,
      lowObstacleX: LEVEL_ONE_CONFIG.lowObstacle.x,
      lowObstacleWidth: LEVEL_ONE_CONFIG.lowObstacle.width,
      highObstacleX: LEVEL_ONE_CONFIG.highObstacle.x,
    };

    expect(getJumpGuideStep({ ...base, playerX: 250 })).toBe('move');
    expect(getJumpGuideStep({ ...base, playerX: 300 })).toBe('jump');
    expect(getJumpGuideStep({ ...base, playerX: 470 })).toBe('practice');
    expect(getJumpGuideStep({ ...base, playerX: 550 })).toBe('wall');
    expect(
      getJumpGuideStep({
        ...base,
        playerX: 250,
        jumpHeightUnits: LEVEL_ONE_CONFIG.jumpPractice.maxHeightUnits,
      }),
    ).toBe('maxed');
  });
});