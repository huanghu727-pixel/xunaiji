import { describe, expect, it } from 'vitest';
import type { LevelDefinition } from '../../src/game/contracts';
import {
  validateLevelDefinitions,
  type LevelCandidate,
} from '../../src/levels/validateLevels';

class FakeScene {}

function candidate(
  folder: string,
  overrides: Partial<{
    id: string;
    title: string;
    order: number;
    sceneClass: unknown;
  }> = {},
): LevelCandidate {
  const definition = {
    metadata: {
      id: overrides.id ?? folder,
      title: overrides.title ?? '测试关卡',
      order: overrides.order ?? 1,
    },
    sceneClass: overrides.sceneClass ?? FakeScene,
  } as unknown as LevelDefinition;
  return { folder, definition };
}

describe('validateLevelDefinitions', () => {
  it('按 order 排序并返回合法关卡', () => {
    const result = validateLevelDefinitions([
      candidate('level-03-final', { order: 30 }),
      candidate('level-01-start', { order: 10 }),
      candidate('level-02-middle', { order: 20 }),
    ]);

    expect(result.map((level) => level.metadata.id)).toEqual([
      'level-01-start',
      'level-02-middle',
      'level-03-final',
    ]);
  });

  it('id 与文件夹不一致时给出明确错误', () => {
    expect(() =>
      validateLevelDefinitions([candidate('level-02-forest', { id: 'level-02-woods' })]),
    ).toThrow(/必须与文件夹名完全一致/);
  });

  it('order 重复时拒绝启动', () => {
    expect(() =>
      validateLevelDefinitions([
        candidate('level-01-start', { order: 1 }),
        candidate('level-02-forest', { order: 1 }),
      ]),
    ).toThrow(/order 1 已被 level-01-start 使用/);
  });

  it('缺少场景类时拒绝启动', () => {
    expect(() =>
      validateLevelDefinitions([
        candidate('level-01-start', { sceneClass: 'not-a-class' }),
      ]),
    ).toThrow(/未导出合法的关卡对象/);
  });

  it('一个关卡都没有时拒绝启动', () => {
    expect(() => validateLevelDefinitions([])).toThrow(/没有发现任何关卡/);
  });
});
