import { lowpass, mixLayers, noise, renderLoop, tone, type LoopSpec } from '../../../shared/audio/synth';
import { defineSound, type SoundDefinition } from '../../../shared/audio/types';

/**
 * 本关的可听槽位。
 *
 * 玩法只引用 SOUND_SLOTS；占位合成、正式音频映射都集中在这里。
 * 正式音频接入：在对应条目补上 fileUrl，引擎优先播放文件，失败时回退到占位音。
 */
export const SOUND_SLOTS = {
  bgm: 'level-02-storytelling:bgm-main',
  pageOpen: 'level-02-storytelling:sfx-page-open',
  tick: 'level-02-storytelling:sfx-tick',
  pageTurn: 'level-02-storytelling:sfx-page-turn',
  wrong: 'level-02-storytelling:sfx-wrong',
} as const;

export const BGM_LOOP: LoopSpec = {
  bpm: 84,
  beats: 16,
  parts: [
    {
      instrument: 'bell',
      gain: 0.6,
      notes: 'A5:1 C6:1 E6:2 F5:1 A5:1 C6:2 G5:1 E5:1 C5:2 D5:1 G5:1 B5:2',
    },
    { instrument: 'pad', gain: 0.35, notes: 'A3+C4+E4:4 F3+A3+C4:4 C4+E4+G4:4 G3+B3+D4:4' },
    { instrument: 'bass', gain: 0.5, notes: 'A2:4 F2:4 C3:4 G2:4' },
  ],
};

function renderBgm(sampleRate: number): Float32Array {
  return renderLoop(sampleRate, BGM_LOOP);
}

function renderPageOpen(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.4, [
    {
      samples: noise(sampleRate, {
        duration: 0.26,
        highpass: 1500,
        lowpass: 6000,
        attack: 0.08,
        release: 0.14,
        gain: 0.8,
        seed: 41,
      }),
    },
    {
      samples: noise(sampleRate, {
        duration: 0.16,
        highpass: 2500,
        attack: 0.04,
        release: 0.1,
        gain: 0.5,
        seed: 42,
      }),
      at: 0.14,
    },
    { samples: tone(sampleRate, { wave: 'triangle', from: 300, to: 420, duration: 0.12, decay: 0.05, gain: 0.25 }) },
  ]);
}

function renderTick(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.07, [
    { samples: tone(sampleRate, { from: 1500, to: 1200, duration: 0.035, decay: 0.01 }) },
    { samples: tone(sampleRate, { from: 800, duration: 0.03, decay: 0.008, gain: 0.5 }) },
  ]);
}

function renderPageTurn(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.3, [
    {
      samples: noise(sampleRate, {
        duration: 0.22,
        highpass: 2000,
        attack: 0.05,
        release: 0.12,
        seed: 43,
      }),
    },
    { samples: tone(sampleRate, { wave: 'triangle', from: 500, to: 300, duration: 0.1, decay: 0.04, gain: 0.3 }) },
  ]);
}

function renderWrong(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.4, [
    {
      samples: lowpass(
        tone(sampleRate, {
          wave: 'square',
          from: 220,
          to: 110,
          duration: 0.28,
          decay: 0.11,
          gain: 0.6,
        }),
        sampleRate,
        1500,
      ),
    },
    { samples: noise(sampleRate, { duration: 0.08, lowpass: 700, decay: 0.03, gain: 0.8, seed: 44 }) },
    { samples: tone(sampleRate, { from: 700, to: 250, duration: 0.12, decay: 0.05, gain: 0.3 }) },
  ]);
}

export const LEVEL_SOUNDS: readonly SoundDefinition[] = [
  defineSound({ id: SOUND_SLOTS.bgm, kind: 'music', volume: 0.5, render: renderBgm }),
  defineSound({ id: SOUND_SLOTS.pageOpen, kind: 'sfx', volume: 0.6, render: renderPageOpen }),
  defineSound({ id: SOUND_SLOTS.tick, kind: 'sfx', volume: 0.45, render: renderTick }),
  defineSound({ id: SOUND_SLOTS.pageTurn, kind: 'sfx', volume: 0.6, render: renderPageTurn }),
  defineSound({ id: SOUND_SLOTS.wrong, kind: 'sfx', volume: 0.8, render: renderWrong }),
];

