import { mixLayers, noise, renderLoop, tone, type LoopSpec } from '../../../shared/audio/synth';
import { defineSound, type SoundDefinition } from '../../../shared/audio/types';

/**
 * 本关的可听槽位。
 *
 * 玩法只引用 SOUND_SLOTS；占位合成、正式音频映射都集中在这里。
 * 正式音频接入：在对应条目补上 fileUrl，引擎优先播放文件，失败时回退到占位音。
 */
export const SOUND_SLOTS = {
  ambience: 'level-07-haunted-house:amb-main',
  heartbeat: 'level-07-haunted-house:amb-heartbeat',
  step: 'level-07-haunted-house:sfx-step',
  ghostHit: 'level-07-haunted-house:sfx-ghost-hit',
} as const;

export const AMBIENCE_LOOP: LoopSpec = {
  bpm: 60,
  beats: 16,
  parts: [
    { instrument: 'pad', gain: 0.5, notes: 'A3+E4:8 F3+B3:8' },
    { instrument: 'bass', gain: 0.4, notes: 'A2:8 F2:8' },
    { instrument: 'bell', gain: 0.3, notes: 'A5:2 E5:6 C6:2 B5:6' },
    { instrument: 'kick', gain: 0.35, grid: 'x---', step: 4 },
  ],
};

function renderAmbience(sampleRate: number): Float32Array {
  return renderLoop(sampleRate, AMBIENCE_LOOP);
}

/** 幽灵靠近时响起的心跳循环。 */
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
    0.8,
    [
      { samples: beat(1), at: 0 },
      { samples: beat(0.65), at: 0.2 },
    ],
    { loop: true },
  );
}

function renderStep(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.1, [
    { samples: noise(sampleRate, { duration: 0.07, lowpass: 600, decay: 0.02, seed: 91 }) },
    { samples: tone(sampleRate, { from: 110, to: 70, duration: 0.06, decay: 0.02, gain: 0.6 }) },
  ]);
}

function renderGhostHit(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.6, [
    {
      samples: tone(sampleRate, {
        from: 700,
        to: 250,
        duration: 0.5,
        attack: 0.01,
        release: 0.2,
        vibratoRate: 9,
        vibratoDepth: 0.06,
      }),
    },
    {
      samples: tone(sampleRate, {
        wave: 'triangle',
        from: 350,
        to: 125,
        duration: 0.5,
        attack: 0.01,
        release: 0.2,
        gain: 0.4,
      }),
    },
    { samples: noise(sampleRate, { duration: 0.25, highpass: 3000, decay: 0.08, gain: 0.25, seed: 92 }) },
  ]);
}

export const LEVEL_SOUNDS: readonly SoundDefinition[] = [
  defineSound({ id: SOUND_SLOTS.ambience, kind: 'ambience', volume: 0.5, render: renderAmbience }),
  defineSound({ id: SOUND_SLOTS.heartbeat, kind: 'ambience', volume: 0.8, render: renderHeartbeat }),
  defineSound({ id: SOUND_SLOTS.step, kind: 'sfx', volume: 0.5, render: renderStep }),
  defineSound({ id: SOUND_SLOTS.ghostHit, kind: 'sfx', volume: 0.8, render: renderGhostHit }),
];

