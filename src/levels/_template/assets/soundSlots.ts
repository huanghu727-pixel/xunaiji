import { mixLayers, tone } from '../../../shared/audio/synth';
import { defineSound, type SoundDefinition } from '../../../shared/audio/types';

/**
 * 本关的可听槽位（模板示例）。
 *
 * 复制模板后按真实玩法重写：每个可听元素一个稳定 ID，以关卡 ID 为前缀。
 * 正式音频接入时在对应条目补 fileUrl，引擎优先播放文件，失败时回退到占位音。
 * 循环音乐与环境音把 kind 设为 music / ambience，并在 ASSET_SLOTS.md 写明循环要求。
 */
export const SOUND_SLOTS = {
  complete: 'level-02-rename-me:sfx-complete',
} as const;

function renderComplete(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.3, [
    { samples: tone(sampleRate, { from: 520, to: 880, duration: 0.25, decay: 0.1 }) },
  ]);
}

export const LEVEL_SOUNDS: readonly SoundDefinition[] = [
  defineSound({
    id: SOUND_SLOTS.complete,
    kind: 'sfx',
    volume: 0.6,
    render: renderComplete,
  }),
];