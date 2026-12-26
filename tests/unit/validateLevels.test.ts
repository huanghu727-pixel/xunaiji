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
    skipAfterFailure: boolean;
  }> = {},
): LevelCandidate {
  const definition = {
    metadata: {
      id: overrides.id ?? folder,
      title: overrides.title ?? '测试关卡',
      order: overrides.order ?? 1,
      ...(overrides.skipAfterFailure === undefined
        ? {}
        : { skipAfterFailure: overrides.skipAfterFailure }),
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

  it('保留失败后可跳过的元数据，未声明时保持关闭', () => {
    const result = validateLevelDefinitions([
      candidate('level-01-start', { skipAfterFailure: true }),
      candidate('level-02-next', { order: 2 }),
    ]);

    expect(result[0]?.metadata.skipAfterFailure).toBe(true);
    expect(result[1]?.metadata.skipAfterFailure).toBeUndefined();
  });

  it('缺少场景类时拒绝启动', () => {
    expect(() =>
      validateLevelDefinitions([
        candidate('level-01-start', { sceneClass: 'not-a-class' }),
      ]),
    ).toThrow(/未导出合法的关卡对象/);
  });

  it('没有关卡时返回空列表，让标题页显示尚未配置提示', () => {
    expect(validateLevelDefinitions([])).toEqual([]);
  });
});
