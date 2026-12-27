import { describe, expect, it } from 'vitest';
import type { CompletionKind } from '../../src/services/ProgressStore';
import {
  getBuildingStatuses,
  getFirstAvailableLevelId,
  getGateStatuses,
  isLevelCleared,
} from '../../src/world/worldState';
import { WORLD_PHASES } from '../../src/world/config';

function lookupFrom(entries: Readonly<Record<string, CompletionKind>>) {
  return (levelId: string): CompletionKind | null => entries[levelId] ?? null;
}

describe('world progression rules', () => {
  it('第一阶段全部完成后解锁第二阶段', () => {
    const lookup = lookupFrom({
      'level-01-jump': 'skipped',
      'level-02-storytelling': 'skipped',
      'level-03-sleep': 'skipped',
    });

    expect(getBuildingStatuses(lookup)).toEqual({
      'phase-1': 'completed',
      'phase-2': 'available',
      'phase-3': 'locked',
    });
  });

  it('第一阶段跳过视为通关', () => {
    expect(isLevelCleared('phase-1', 'skipped')).toBe(true);
    expect(isLevelCleared('phase-2', 'skipped')).toBe(false);
  });

  it('建筑内关卡严格按顺序开放', () => {
    const lookup = lookupFrom({ 'level-01-jump': 'skipped' });
    expect(getGateStatuses('phase-1', lookup)).toEqual([
      'completed',
      'available',
      'locked',
    ]);
  });

  it('第四、五关完成后解锁第三阶段', () => {
    const lookup = lookupFrom({
      'level-01-jump': 'skipped',
      'level-02-storytelling': 'skipped',
      'level-03-sleep': 'skipped',
      'level-04-performance': 'completed',
      'level-05-wealth': 'completed',
    });

    const statuses = getBuildingStatuses(lookup);
    expect(statuses['phase-1']).toBe('completed');
    expect(statuses['phase-2']).toBe('completed');
    expect(statuses['phase-3']).toBe('available');
  });

  it('可以取得当前建筑中第一个尚未通关的关卡', () => {
    const lookup = lookupFrom({
      'level-01-jump': 'skipped',
      'level-02-storytelling': 'skipped',
    });
    expect(getFirstAvailableLevelId('phase-1', lookup)).toBe('level-03-sleep');
    expect(WORLD_PHASES.map((phase) => phase.levelIds.length)).toEqual([3, 2, 3]);
  });
});