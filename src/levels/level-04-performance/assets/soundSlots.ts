import { lowpass, mixLayers, noise, renderLoop, tone, type LoopSpec } from '../../../shared/audio/synth';
import { defineSound, type SoundDefinition } from '../../../shared/audio/types';

/**
 * 本关的可听槽位。
 *
 * 玩法只引用 SOUND_SLOTS；占位合成、正式音频映射都集中在这里。
 * 正式音频接入：在对应条目补上 fileUrl，引擎优先播放文件，失败时回退到占位音。
 */
export const SOUND_SLOTS = {
  bgm: 'level-04-performance:bgm-main',
  work: 'level-04-performance:sfx-work',
  warning: 'level-04-performance:sfx-warning',
  overflow: 'level-04-performance:sfx-overflow',
} as const;

export const BGM_LOOP: LoopSpec = {
  bpm: 132,
  beats: 16,
  parts: [
    {
      instrument: 'pluck',
      gain: 0.5,
      notes:
        'A4:0.5 C5:0.5 E5:0.5 C5:0.5 A4:0.5 C5:0.5 E5:0.5 C5:0.5 A4:0.5 C5:0.5 E5:0.5 C5:0.5 A4:0.5 C5:0.5 E5:0.5 C5:0.5 D5:0.5 F5:0.5 A5:0.5 F5:0.5 D5:0.5 F5:0.5 A5:0.5 F5:0.5 E5:0.5 G#5:0.5 B5:0.5 G#5:0.5 E5:1 B4:1',
    },
    {
      instrument: 'bass',
      gain: 0.7,
      notes: 'A2:1 A2:1 A2:1 A2:1 A2:1 A2:1 A2:1 A2:1 D3:1 D3:1 D3:1 D3:1 E2:1 E2:1 E2:1 E2:1',
    },
    { instrument: 'hat', gain: 0.3, grid: '-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x', step: 0.5 },
    { instrument: 'kick', gain: 0.5, grid: 'x---x---x---x---', step: 1 },
  ],
};

function renderBgm(sampleRate: number): Float32Array {
  return renderLoop(sampleRate, BGM_LOOP);
}

function renderWork(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.14, [
    { samples: noise(sampleRate, { duration: 0.05, highpass: 1200, decay: 0.012, gain: 0.8, seed: 61 }) },
    { samples: tone(sampleRate, { wave: 'triangle', from: 260, to: 180, duration: 0.07, decay: 0.025, gain: 0.8 }) },
    { samples: tone(sampleRate, { from: 620, duration: 0.04, decay: 0.015, gain: 0.4 }), at: 0.05 },
  ]);
}

function renderWarning(sampleRate: number): Float32Array {
  const beep = (): Float32Array =>
    lowpass(
      tone(sampleRate, {
        wave: 'square',
        from: 880,
        duration: 0.07,
        attack: 0.005,
        release: 0.02,
        gain: 0.5,
      }),
      sampleRate,
      2600,
    );
  return mixLayers(sampleRate, 0.24, [
    { samples: beep(), at: 0 },
    { samples: beep(), at: 0.12 },
  ]);
}

function renderOverflow(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.9, [
    {
      samples: noise(sampleRate, {
        duration: 0.8,
        lowpass: 2500,
        attack: 0.02,
        decay: 0.3,
        gain: 0.9,
        seed: 62,
      }),
    },
    { samples: tone(sampleRate, { wave: 'triangle', from: 400, to: 120, duration: 0.5, decay: 0.2, gain: 0.5 }) },
  ]);
}

export const LEVEL_SOUNDS: readonly SoundDefinition[] = [
  defineSound({ id: SOUND_SLOTS.bgm, kind: 'music', volume: 0.45, render: renderBgm }),
  defineSound({ id: SOUND_SLOTS.work, kind: 'sfx', volume: 0.65, render: renderWork }),
  defineSound({ id: SOUND_SLOTS.warning, kind: 'sfx', volume: 0.45, render: renderWarning }),
  defineSound({ id: SOUND_SLOTS.overflow, kind: 'sfx', volume: 0.8, render: renderOverflow }),
];

