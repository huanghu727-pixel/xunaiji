export interface AttemptProgress {
  readonly attemptedCount: number;
  readonly totalCount: number;
  readonly allAttempted: boolean;
}

export function recordOptionAttempt(
  attempted: ReadonlySet<string>,
  optionId: string,
): Set<string> {
  const next = new Set(attempted);
  next.add(optionId);
  return next;
}

export function getAttemptProgress(
  attempted: ReadonlySet<string>,
  optionIds: readonly string[],
): AttemptProgress {
  const attemptedCount = optionIds.filter((optionId) => attempted.has(optionId)).length;
  return {
    attemptedCount,
    totalCount: optionIds.length,
    allAttempted: attemptedCount === optionIds.length,
  };
}

export type StorytellingGuideStep =
  | 'story'
  | 'choose'
  | 'retry'
  | 'last-choice'
  | 'resolving'
  | 'complete';

export interface StorytellingGuideStepInput {
  readonly storyVisible: boolean;
  readonly selectionLocked: boolean;
  readonly attemptedCount: number;
  readonly totalCount: number;
  readonly isRetryAttempt: boolean;
}

/** 根据故事、答题和重试状态选择当前最相关的关卡引导。 */
export function getStorytellingGuideStep(
  input: StorytellingGuideStepInput,
): StorytellingGuideStep {
  if (input.storyVisible) {
    return 'story';
  }
  if (input.selectionLocked) {
    return 'resolving';
  }
  if (input.attemptedCount >= input.totalCount) {
    return 'complete';
  }
  if (input.attemptedCount === input.totalCount - 1) {
    return 'last-choice';
  }
  if (input.isRetryAttempt && input.attemptedCount > 0) {
    return 'retry';
  }
  return 'choose';
}