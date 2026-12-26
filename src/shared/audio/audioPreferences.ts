import type { StorageLike } from '../../services/ProgressStore';

export const AUDIO_STORAGE_KEY = 'xunaiji.audio.v1';

/** 读取静音偏好；存储不可用或内容损坏时默认开启声音。 */
export function loadMutedPreference(storage: StorageLike | null): boolean {
  if (!storage) {
    return false;
  }
  try {
    const raw = storage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) {
      return false;
    }
    const parsed: unknown = JSON.parse(raw);
    return (
      typeof parsed === 'object' &&
      parsed !== null &&
      (parsed as Record<string, unknown>).muted === true
    );
  } catch {
    return false;
  }
}

/** 保存静音偏好；写入失败不影响游戏。 */
export function saveMutedPreference(storage: StorageLike | null, muted: boolean): void {
  if (!storage) {
    return;
  }
  try {
    storage.setItem(AUDIO_STORAGE_KEY, JSON.stringify({ version: 1, muted }));
  } catch {
    // 隐私模式或配额不足时只保留本次会话的设置。
  }
}
