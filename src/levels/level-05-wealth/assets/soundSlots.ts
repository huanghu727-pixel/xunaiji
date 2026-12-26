import { lowpass, mixLayers, noise, noteToHz, renderLoop, renderNote, tone, type LoopSpec } from '../../../shared/audio/synth';
import { defineSound, type SoundDefinition } from '../../../shared/audio/types';

/**
 * 本关的可听槽位。
 *
 * 玩法只引用 SOUND_SLOTS；占位合成、正式音频映射都集中在这里。
 * 正式音频接入：在对应条目补上 fileUrl，引擎优先播放文件，失败时回退到占位音。
 */
export const SOUND_SLOTS = {
  bgm: 'level-05-wealth:bgm-main',
  heartbeat: 'level-05-wealth:amb-heartbeat',
  buy: 'level-05-wealth:sfx-buy',
  warning: 'level-05-wealth:sfx-warning',
  debtCrash: 'level-05-wealth:sfx-debt-crash',
  collapse: 'level-05-wealth:sfx-collapse',
} as const;

export const BGM_LOOP: LoopSpec = {
  bpm: 112,
  beats: 16,
  parts: [
    {
      instrument: 'pluck',
      gain: 0.5,
      notes: 'F#5:1 A5:1 C#6:1 A5:1 D5:1 F#5:1 B5:1 F#5:1 E5:1 G5:1 B5:1 G5:1 C#5:1 E5:1 G5:1 E5:1',
    },
    { instrument: 'bass', gain: 0.65, notes: 'D3:2 A2:2 B2:2 F#2:2 E2:2 B2:2 A2:2 E3:2' },
    { instrument: 'hat', gain: 0.25, grid: 'x--x--x-x--x--x-x--x--x-x--x--x-', step: 0.5 },
    { instrument: 'kick', gain: 0.45, grid: 'x-----x-x-----x-', step: 1 },
  ],
};

function renderBgm(sampleRate: number): Float32Array {
  return renderLoop(sampleRate, BGM_LOOP);
}

/** 生命偏低时响起的心跳循环。 */
function renderHeartbeat(sampleRate: number): Float32Array {
  const beat = (gain: number): Float32Array =>
    mixLayers(
      sampleRate,
      0.14,
      [
        { samples: tone(sampleRate, { from: 72, to: 44, duration: 0.14, decay: 0.045, gain }) },
        { samples: tone(sampleRate, { from: 150, to: 80, duration: 0.1, decay: 0.03, gain: gain * 0.4 }) },
      ],
      { peak: 1 },
    );
  return mixLayers(
    sampleRate,
    0.85,
    [
      { samples: beat(1), at: 0 },
      { samples: beat(0.65), at: 0.2 },
    ],
    { loop: true },
  );
}

function renderBuy(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.6, [
    { samples: noise(sampleRate, { duration: 0.05, highpass: 2500, decay: 0.015, gain: 0.6, seed: 71 }) },
    { samples: renderNote(sampleRate, 'bell', noteToHz('B6'), 0.12), at: 0.05, gain: 0.8 },
    { samples: renderNote(sampleRate, 'bell', noteToHz('E7'), 0.25), at: 0.13 },
  ]);
}

function renderWarning(sampleRate: number): Float32Array {
  const beep = (hz: number): Float32Array =>
    lowpass(
      tone(sampleRate, {
        wave: 'square',
        from: hz,
        duration: 0.08,
        attack: 0.005,
        release: 0.02,
        gain: 0.5,
      }),
      sampleRate,
      2200,
    );
  return mixLayers(sampleRate, 0.26, [
    { samples: beep(520), at: 0 },
    { samples: beep(390), at: 0.14 },
  ]);
}

function renderDebtCrash(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.8, [
    {
      samples: lowpass(
        tone(sampleRate, {
          wave: 'sawtooth',
          from: 500,
          to: 90,
          duration: 0.6,
          decay: 0.25,
          gain: 0.5,
        }),
        sampleRate,
        2000,
      ),
    },
    { samples: noise(sampleRate, { duration: 0.4, highpass: 3000, decay: 0.12, gain: 0.5, seed: 72 }) },
  ]);
}

function renderCollapse(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.9, [
    { samples: tone(sampleRate, { from: 300, to: 60, duration: 0.8, decay: 0.3 }) },
    { samples: tone(sampleRate, { wave: 'triangle', from: 150, to: 40, duration: 0.8, decay: 0.3, gain: 0.5 }) },
  ]);
}

export const LEVEL_SOUNDS: readonly SoundDefinition[] = [
  defineSound({ id: SOUND_SLOTS.bgm, kind: 'music', volume: 0.45, render: renderBgm }),
  defineSound({ id: SOUND_SLOTS.heartbeat, kind: 'ambience', volume: 0.8, render: renderHeartbeat }),
  defineSound({ id: SOUND_SLOTS.buy, kind: 'sfx', volume: 0.6, render: renderBuy }),
  defineSound({ id: SOUND_SLOTS.warning, kind: 'sfx', volume: 0.4, render: renderWarning }),
  defineSound({ id: SOUND_SLOTS.debtCrash, kind: 'sfx', volume: 0.75, render: renderDebtCrash }),
  defineSound({ id: SOUND_SLOTS.collapse, kind: 'sfx', volume: 0.75, render: renderCollapse }),
];

