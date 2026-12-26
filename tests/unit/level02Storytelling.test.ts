import { describe, expect, it } from 'vitest';
import { STORY_CONTENT } from '../../src/levels/level-02-storytelling/content';
import {
  getAttemptProgress,
  getStorytellingGuideStep,
  recordOptionAttempt,
} from '../../src/levels/level-02-storytelling/mechanics';

describe('level-02-storytelling attempt mechanics', () => {
  it('只记录不同选项，重复选项不会增加尝试数', () => {
    let attempted = new Set<string>();
    attempted = recordOptionAttempt(attempted, 'option-a');
    attempted = recordOptionAttempt(attempted, 'option-a');

    expect(attempted.size).toBe(1);
    expect(
      getAttemptProgress(
        attempted,
        STORY_CONTENT.options.map((option) => option.id),
      ),
    ).toEqual({ attemptedCount: 1, totalCount: 4, allAttempted: false });
  });

  it('四个不同选项全部尝试后才满足跳过条件', () => {
    const optionIds = STORY_CONTENT.options.map((option) => option.id);
    let attempted = new Set<string>();

    for (const optionId of optionIds.slice(0, 3)) {
      attempted = recordOptionAttempt(attempted, optionId);
    }
    expect(getAttemptProgress(attempted, optionIds).allAttempted).toBe(false);

    attempted = recordOptionAttempt(attempted, optionIds[3] ?? 'missing');
    expect(getAttemptProgress(attempted, optionIds)).toEqual({
      attemptedCount: 4,
      totalCount: 4,
      allAttempted: true,
    });
  });

  it('关卡引导会随故事、首次答题、重试、最后一个选项和失败结算切换', () => {
    const base = {
      storyVisible: false,
      selectionLocked: false,
      attemptedCount: 0,
      totalCount: 4,
      isRetryAttempt: false,
    };

    expect(getStorytellingGuideStep({ ...base, storyVisible: true })).toBe('story');
    expect(getStorytellingGuideStep(base)).toBe('choose');
    expect(
      getStorytellingGuideStep({ ...base, attemptedCount: 1, isRetryAttempt: true }),
    ).toBe('retry');
    expect(
      getStorytellingGuideStep({ ...base, attemptedCount: 3, isRetryAttempt: true }),
    ).toBe('last-choice');
    expect(
      getStorytellingGuideStep({ ...base, attemptedCount: 1, selectionLocked: true }),
    ).toBe('resolving');
    expect(
      getStorytellingGuideStep({ ...base, attemptedCount: 4 }),
    ).toBe('complete');
  });
});