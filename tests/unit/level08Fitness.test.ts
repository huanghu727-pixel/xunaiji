import { describe, expect, it } from 'vitest';
import { LEVEL_EIGHT_CONFIG } from '../../src/levels/level-08-fitness/config';
import {
  advanceTremor,
  hasFitnessFailed,
  reduceTremor,
} from '../../src/levels/level-08-fitness/mechanics';

describe('level-08-fitness mechanics', () => {
  it('点击降低颤抖且不会低于零', () => {
    expect(reduceTremor(20, 7)).toBe(13);
    expect(reduceTremor(3, 7)).toBe(0);
  });

  it('颤抖随时间增长并在阈值触发失败', () => {
    const next = advanceTremor(95, 500, 32, 100);
    expect(next).toBe(101);
    expect(hasFitnessFailed(next, LEVEL_EIGHT_CONFIG.tremor.failureThreshold)).toBe(true);
  });
});