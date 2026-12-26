import { lowpass, mixLayers, noise, renderLoop, repeat, tone, type LoopSpec } from '../../../shared/audio/synth';
import { defineSound, type SoundDefinition } from '../../../shared/audio/types';

/**
 * 本关的可听槽位。
 *
 * 玩法只引用 SOUND_SLOTS；占位合成、正式音频映射都集中在这里。
 * 正式音频接入：在对应条目补上 fileUrl，引擎优先播放文件，失败时回退到占位音。
 */
export const SOUND_SLOTS = {
  bgm: 'level-06-racing:bgm-main',
  engine: 'level-06-racing:amb-engine',
  crash: 'level-06-racing:sfx-crash',
} as const;

/**
 * 背景音乐：D 大调的黄昏兜风主题（I–vi–IV–V），140 BPM。
 * 旋律用柔和的拨弦音色，低音走八分音符并带八度跳进，配合四拍底鼓和二四拍军鼓。
 */
export const BGM_LOOP: LoopSpec = {
  bpm: 140,
  beats: 16,
  parts: [
    {
      instrument: 'pluck',
      gain: 0.6,
      notes: 'F#5:1 A5:1 B5:1 A5:1 F#5:1 D5:1 B4:2 G5:1 B5:1 D6:1 B5:1 A5:1 E5:1 C#5:2',
    },
    {
      instrument: 'bass',
      gain: 0.65,
      notes: `${repeat('D3:0.5 D3:0.5 D3:0.5 D4:0.5', 2)} ${repeat('B2:0.5 B2:0.5 B2:0.5 B3:0.5', 2)} ${repeat('G2:0.5 G2:0.5 G2:0.5 G3:0.5', 2)} ${repeat('A2:0.5 A2:0.5 A2:0.5 A3:0.5', 2)}`,
    },
    { instrument: 'kick', gain: 0.5, grid: 'x---x---x---x---', step: 1 },
    { instrument: 'snare', gain: 0.3, grid: '-x-x-x-x-x-x-x-x', step: 1 },
    { instrument: 'hat', gain: 0.25, grid: '-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x', step: 0.5 },
  ],
};

function renderBgm(sampleRate: number): Float32Array {
  return renderLoop(sampleRate, BGM_LOOP);
}

/**
 * 引擎循环：只用四个逐渐减弱的正弦谐波叠成圆润的低鸣，不再使用锯齿波，
 * 12 Hz 的轻微起伏带来引擎的“突突”节奏。
 * 0.5 秒内所有分量都走整数个周期，保证首尾无缝；车速越高，播放速率与音量越大。
 */
function renderEngine(sampleRate: number): Float32Array {
  const seconds = 0.5;
  const length = Math.max(1, Math.round(seconds * sampleRate));
  const out = new Float32Array(length);
  const twoPi = Math.PI * 2;
  for (let index = 0; index < length; index += 1) {
    const t = index / sampleRate;
    const hum =
      Math.sin(twoPi * 80 * t) * 0.5 +
      Math.sin(twoPi * 160 * t + 0.4) * 0.35 +
      Math.sin(twoPi * 240 * t + 1.1) * 0.2 +
      Math.sin(twoPi * 320 * t + 2) * 0.1;
    const pulse = 0.82 + 0.18 * Math.sin(twoPi * 12 * t);
    out[index] = hum * pulse * 0.85;
  }
  return out;
}

function renderCrash(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.7, [
    { samples: noise(sampleRate, { duration: 0.6, lowpass: 3000, decay: 0.18, gain: 0.9, seed: 82 }) },
    {
      samples: lowpass(
        tone(sampleRate, {
          wave: 'square',
          from: 120,
          to: 40,
          duration: 0.4,
          decay: 0.15,
          gain: 0.6,
        }),
        sampleRate,
        900,
      ),
    },
    { samples: tone(sampleRate, { from: 2000, to: 500, duration: 0.15, decay: 0.05, gain: 0.3 }) },
  ]);
}

export const LEVEL_SOUNDS: readonly SoundDefinition[] = [
  defineSound({ id: SOUND_SLOTS.bgm, kind: 'music', volume: 0.4, render: renderBgm }),
  defineSound({ id: SOUND_SLOTS.engine, kind: 'ambience', volume: 0.35, render: renderEngine }),
  defineSound({ id: SOUND_SLOTS.crash, kind: 'sfx', volume: 0.85, render: renderCrash }),
];

