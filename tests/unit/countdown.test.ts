import { describe, expect, it } from 'vitest';
import { getCountdownTick } from '../../src/shared/audio/countdown';
import {
  loadMutedPreference,
  saveMutedPreference,
  AUDIO_STORAGE_KEY,
} from '../../src/shared/audio/audioPreferences';
import type { StorageLike } from '../../src/services/ProgressStore';

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value;
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
}

describe('countdown tick', () => {
  it('只在最后三秒的每个整秒响一次', () => {
    expect(getCountdownTick(9_000, null)).toEqual({ second: null, play: false });
    expect(getCountdownTick(3_000, null)).toEqual({ second: 3, play: true });
    expect(getCountdownTick(2_900, 3)).toEqual({ second: 3, play: false });
    expect(getCountdownTick(2_000, 3)).toEqual({ second: 2, play: true });
    expect(getCountdownTick(1_000, 2)).toEqual({ second: 1, play: true });
    expect(getCountdownTick(0, 1)).toEqual({ second: 1, play: false });
  });

  it('重新计时后会再次提示', () => {
    expect(getCountdownTick(8_000, 1)).toEqual({ second: null, play: false });
    expect(getCountdownTick(2_500, null)).toEqual({ second: 3, play: true });
  });
});

describe('audio preferences', () => {
  it('默认开启声音，并能保存和读取静音偏好', () => {
    const storage = memoryStorage();
    expect(loadMutedPreference(storage)).toBe(false);

    saveMutedPreference(storage, true);
    expect(loadMutedPreference(storage)).toBe(true);

    saveMutedPreference(storage, false);
    expect(loadMutedPreference(storage)).toBe(false);
  });

  it('存储不可用或内容损坏时仍然默认开启声音', () => {
    expect(loadMutedPreference(null)).toBe(false);
    expect(loadMutedPreference(memoryStorage({ [AUDIO_STORAGE_KEY]: '{broken' }))).toBe(false);
    expect(loadMutedPreference(memoryStorage({ [AUDIO_STORAGE_KEY]: '{"muted":"yes"}' }))).toBe(false);
  });
});