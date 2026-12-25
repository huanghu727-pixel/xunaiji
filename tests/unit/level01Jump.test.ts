import { describe, expect, it } from 'vitest';
import { LEVEL_ONE_CONFIG } from '../../src/levels/level-01-jump/config';
import { advanceJumpPractice, type JumpPracticeState } from '../../src/levels/level-01-jump/mechanics';

describe('level-01-jump practice mechanics', () => {
  it('每五次按键提升一个单位，第五次立即生效', () => {
    let state: JumpPracticeState = {
      heightUnits: LEVEL_ONE_CONFIG.jumpPractice.initialHeightUnits,
      presses: 0,
    };

    for (let index = 0; index < 4; index += 1) {
      state = advanceJumpPractice(
        state,
        LEVEL_ONE_CONFIG.jumpPractice.maxHeightUnits,
        LEVEL_ONE_CONFIG.jumpPractice.pressesPerUpgrade,
      );
    }
    expect(state).toEqual({ heightUnits: 3, presses: 4 });

    state = advanceJumpPractice(
      state,
      LEVEL_ONE_CONFIG.jumpPractice.maxHeightUnits,
      LEVEL_ONE_CONFIG.jumpPractice.pressesPerUpgrade,
    );
    expect(state).toEqual({ heightUnits: 4, presses: 5 });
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
});