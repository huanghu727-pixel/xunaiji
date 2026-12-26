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
