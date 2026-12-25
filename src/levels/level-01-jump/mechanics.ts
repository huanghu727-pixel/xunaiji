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