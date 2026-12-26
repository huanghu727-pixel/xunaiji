import { lowpass, mixLayers, noise, noteToHz, renderLoop, renderNote, tone, type LoopSpec } from '../../../shared/audio/synth';
import { defineSound, type SoundDefinition } from '../../../shared/audio/types';

/**
 * 本关的可听槽位。
 *
 * 玩法只引用 SOUND_SLOTS；占位合成、正式音频映射都集中在这里。
 * 正式音频接入：在对应条目补上 fileUrl（例如 import jumpUrl from './final/sfx-jump.wav'），
 * 引擎会优先播放文件，缺失或加载失败时仍回退到这里的占位音。
 */
export const SOUND_SLOTS = {
  bgm: 'level-01-jump:bgm-main',
  jump: 'level-01-jump:sfx-jump',
  land: 'level-01-jump:sfx-land',
  stepUp: 'level-01-jump:sfx-step-up',
  wallHit: 'level-01-jump:sfx-wall-hit',
} as const;

export const BGM_LOOP: LoopSpec = {
  bpm: 120,
  beats: 16,
  parts: [
    {
      instrument: 'pluck',
      gain: 0.55,
      notes: 'E5:1 G5:1 C6:1 G5:1 F5:1 A5:1 C6:1 A5:1 D5:1 G5:1 B5:1 G5:1 C6:2 E5:1 C5:1',
    },
    { instrument: 'bass', gain: 0.7, notes: 'C3:2 G2:2 F2:2 C3:2 G2:2 D3:2 C3:2 G2:2' },
    { instrument: 'kick', gain: 0.5, grid: 'x---x---x---x---', step: 1 },
    { instrument: 'hat', gain: 0.22, grid: '-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x', step: 0.5 },
  ],
};

function renderBgm(sampleRate: number): Float32Array {
  return renderLoop(sampleRate, BGM_LOOP);
}

function renderJump(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.2, [
    { samples: tone(sampleRate, { from: 320, to: 720, duration: 0.16, decay: 0.07, gain: 0.9 }) },
    {
      samples: tone(sampleRate, {
        wave: 'triangle',
        from: 160,
        to: 360,
        duration: 0.12,
        decay: 0.05,
        gain: 0.4,
      }),
    },
  ]);
}

function renderLand(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.12, [
    { samples: tone(sampleRate, { from: 150, to: 70, duration: 0.09, decay: 0.03 }) },
    { samples: noise(sampleRate, { duration: 0.05, lowpass: 900, decay: 0.015, gain: 0.6, seed: 21 }) },
  ]);
}

function renderStepUp(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.6, [
    { samples: renderNote(sampleRate, 'bell', noteToHz('E6'), 0.12), gain: 0.8 },
    { samples: renderNote(sampleRate, 'bell', noteToHz('A6'), 0.2), at: 0.07 },
  ]);
}

function renderWallHit(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.3, [
    {
      samples: lowpass(
        tone(sampleRate, {
          wave: 'square',
          from: 180,
          to: 70,
          duration: 0.22,
          decay: 0.08,
          gain: 0.6,
        }),
        sampleRate,
        1400,
      ),
    },
    { samples: noise(sampleRate, { duration: 0.12, lowpass: 1200, decay: 0.04, gain: 0.7, seed: 31 }) },
    { samples: tone(sampleRate, { from: 900, to: 300, duration: 0.1, decay: 0.04, gain: 0.35 }) },
  ]);
}

export const LEVEL_SOUNDS: readonly SoundDefinition[] = [
  defineSound({ id: SOUND_SLOTS.bgm, kind: 'music', volume: 0.5, render: renderBgm }),
  defineSound({ id: SOUND_SLOTS.jump, kind: 'sfx', volume: 0.7, render: renderJump }),
  defineSound({ id: SOUND_SLOTS.land, kind: 'sfx', volume: 0.6, render: renderLand }),
  defineSound({ id: SOUND_SLOTS.stepUp, kind: 'sfx', volume: 0.5, render: renderStepUp }),
  defineSound({ id: SOUND_SLOTS.wallHit, kind: 'sfx', volume: 0.8, render: renderWallHit }),
];

