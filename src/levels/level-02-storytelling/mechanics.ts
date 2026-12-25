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