import { describe, expect, it } from 'vitest';
import {
  ProgressStore,
  type StorageLike,
} from '../../src/services/ProgressStore';

class MemoryStorage implements StorageLike {
  private readonly values = new Map<string, string>();

  public getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  public setItem(key: string, value: string): void {
    this.values.set(key, value);
  }

  public removeItem(key: string): void {
    this.values.delete(key);
  }
}

describe('ProgressStore', () => {
  it('开始为空，记录通关后可读取成绩', () => {
    const storage = new MemoryStorage();
    const progress = new ProgressStore(storage, 'test-progress');

    expect(progress.hasProgress()).toBe(false);
    expect(progress.getBestTimeMs('level-01-test')).toBeNull();

    progress.recordCompletion('level-01-test', 12_345.6);

    expect(progress.hasProgress()).toBe(true);
    expect(progress.isCompleted('level-01-test')).toBe(true);
    expect(progress.getBestTimeMs('level-01-test')).toBe(12_346);
  });

  it('重复通关只保留更短的用时', () => {
    const progress = new ProgressStore(new MemoryStorage(), 'test-progress');

    progress.recordCompletion('level-01-test', 9_000);
    progress.recordCompletion('level-01-test', 12_000);
    expect(progress.getBestTimeMs('level-01-test')).toBe(9_000);

    progress.recordCompletion('level-01-test', 7_200);
    expect(progress.getBestTimeMs('level-01-test')).toBe(7_200);
  });

  it('会把异常用时归零而不写入 NaN', () => {
    const progress = new ProgressStore(new MemoryStorage(), 'test-progress');

    progress.recordCompletion('level-01-test', Number.NaN);
    expect(progress.getBestTimeMs('level-01-test')).toBe(0);

    progress.recordCompletion('level-01-test', -50);
    expect(progress.getBestTimeMs('level-01-test')).toBe(0);
  });

  it('损坏的存档会被当作新游戏处理', () => {
    const storage = new MemoryStorage();
    storage.setItem('test-progress', '{not-valid-json');

    expect(new ProgressStore(storage, 'test-progress').hasProgress()).toBe(false);

    storage.setItem('test-progress', JSON.stringify({ version: 1, completed: { bad: 1 } }));
    expect(new ProgressStore(storage, 'test-progress').hasProgress()).toBe(false);
  });

  it('重置后清空全部记录', () => {
    const progress = new ProgressStore(new MemoryStorage(), 'test-progress');
    progress.recordCompletion('level-01-test', 1_000);

    progress.reset();

    expect(progress.hasProgress()).toBe(false);
  });

  it('跳过会记为已完成并保留 completionKind', () => {
    const progress = new ProgressStore(new MemoryStorage(), 'test-progress');

    progress.recordCompletion('level-01-test', 4_200, 'skipped');

    expect(progress.isCompleted('level-01-test')).toBe(true);
    expect(progress.getCompletionKind('level-01-test')).toBe('skipped');
    expect(progress.getBestTimeMs('level-01-test')).toBe(4_200);
  });

  it('旧版没有 completionKind 的记录按正常完成兼容读取', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      'test-progress',
      JSON.stringify({
        version: 1,
        completed: {
          'level-01-test': {
            bestTimeMs: 3_500,
            completedAt: '2026-01-01T00:00:00.000Z',
          },
        },
        updatedAt: '2026-01-01T00:00:00.000Z',
      }),
    );

    const progress = new ProgressStore(storage, 'test-progress');
    expect(progress.isCompleted('level-01-test')).toBe(true);
    expect(progress.getCompletionKind('level-01-test')).toBe('completed');
  });

  it('之后正常完成会覆盖跳过状态，并用正常完成成绩重新计时', () => {
    const progress = new ProgressStore(new MemoryStorage(), 'test-progress');

    progress.recordCompletion('level-01-test', 2_000, 'skipped');
    progress.recordCompletion('level-01-test', 8_000, 'completed');

    expect(progress.getCompletionKind('level-01-test')).toBe('completed');
    expect(progress.getBestTimeMs('level-01-test')).toBe(8_000);
  });
  it('正常完成后再跳过不会降级状态或改写最佳用时', () => {
    const progress = new ProgressStore(new MemoryStorage(), 'test-progress');

    progress.recordCompletion('level-01-test', 9_000, 'completed');
    progress.recordCompletion('level-01-test', 1_000, 'skipped');

    expect(progress.getCompletionKind('level-01-test')).toBe('completed');
    expect(progress.getBestTimeMs('level-01-test')).toBe(9_000);
  });
  it('无可用存储时仍能在内存中完成当前游戏流程', () => {
    const progress = new ProgressStore(null, 'test-progress');

    progress.recordCompletion('level-01-test', 2_500);

    expect(progress.hasProgress()).toBe(false);
    expect(progress.getBestTimeMs('level-01-test')).toBeNull();
  });
});
