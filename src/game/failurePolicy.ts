import type { LevelFailureInput } from './contracts';

export interface LevelFailureActions {
  readonly canSkip: boolean;
  readonly canRetry: boolean;
}

export function resolveFailureActions(
  skipAfterFailure: boolean | undefined,
  failure: LevelFailureInput,
): LevelFailureActions {
  return {
    canSkip: skipAfterFailure === true && (failure.allowSkip ?? true),
    canRetry: failure.allowRetry ?? true,
  };
}