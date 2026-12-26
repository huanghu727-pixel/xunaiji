export interface JumpPracticeState {
  readonly heightUnits: number;
  readonly presses: number;
}

export function advanceJumpPractice(
  current: JumpPracticeState,
  maxHeightUnits: number,
  pressesPerUpgrade: number,
): JumpPracticeState {
  const presses = current.presses + 1;
  const heightUnits =
    presses % pressesPerUpgrade === 0 && current.heightUnits < maxHeightUnits
      ? current.heightUnits + 1
      : current.heightUnits;

  return { heightUnits, presses };
}

export type JumpLevelFailureAction = 'none' | 'retry' | 'skip';

/** 伤痕达到上限时立即结算；跳跃能力是否满级决定能否出现跳过。 */
export function getJumpLevelFailureAction(
  scars: number,
  jumpHeightUnits: number,
  requiredScars: number,
  maxHeightUnits: number,
): JumpLevelFailureAction {
  if (scars < requiredScars) {
    return 'none';
  }
  return jumpHeightUnits >= maxHeightUnits ? 'skip' : 'retry';
}

export type JumpGuideStep = 'move' | 'jump' | 'practice' | 'wall' | 'maxed';

export interface JumpGuideStepInput {
  readonly playerX: number;
  readonly jumpHeightUnits: number;
  readonly maxHeightUnits: number;
  readonly lowObstacleX: number;
  readonly lowObstacleWidth: number;
  readonly highObstacleX: number;
}

/** 根据当前位置和练习进度选择当前最相关的操作引导。 */
export function getJumpGuideStep(input: JumpGuideStepInput): JumpGuideStep {
  if (input.jumpHeightUnits >= input.maxHeightUnits) {
    return 'maxed';
  }
  if (input.playerX >= input.highObstacleX - 220) {
    return 'wall';
  }
  if (input.playerX >= input.lowObstacleX + input.lowObstacleWidth / 2 + 24) {
    return 'practice';
  }
  if (input.playerX >= input.lowObstacleX - 110) {
    return 'jump';
  }
  return 'move';
}