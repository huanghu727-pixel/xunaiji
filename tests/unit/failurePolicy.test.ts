import { describe, expect, it } from 'vitest';
import { resolveFailureActions } from '../../src/game/failurePolicy';

describe('resolveFailureActions', () => {
  it('第一关沿用元数据默认，在失败后显示重试和跳过', () => {
    expect(
      resolveFailureActions(true, { message: '失败' }),
    ).toEqual({ canSkip: true, canRetry: true });
  });

  it('第二关未满足条件时只允许重试', () => {
    expect(
      resolveFailureActions(true, { message: '失败', allowSkip: false }),
    ).toEqual({ canSkip: false, canRetry: true });
  });

  it('满足条件后可只显示跳过', () => {
    expect(
      resolveFailureActions(true, {
        message: '完成四选一',
        allowSkip: true,
        allowRetry: false,
      }),
    ).toEqual({ canSkip: true, canRetry: false });
  });

  it('元数据关闭时不能被单次失败请求绕过', () => {
    expect(
      resolveFailureActions(undefined, {
        message: '第四关失败',
        allowSkip: true,
      }),
    ).toEqual({ canSkip: false, canRetry: true });
  });
});