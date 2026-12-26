import { mixLayers, noise, renderLoop, tone, type LoopSpec } from '../../../shared/audio/synth';
import { defineSound, type SoundDefinition } from '../../../shared/audio/types';

/**
 * 本关的可听槽位。
 *
 * 玩法只引用 SOUND_SLOTS；占位合成、正式音频映射都集中在这里。
 * 正式音频接入：在对应条目补上 fileUrl，引擎优先播放文件，失败时回退到占位音。
 */
export const SOUND_SLOTS = {
  bgm: 'level-03-sleep:bgm-main',
  heartbeat: 'level-03-sleep:amb-heartbeat',
  eyePop: 'level-03-sleep:sfx-eye-pop',
  yawn: 'level-03-sleep:sfx-yawn',
  fallAsleep: 'level-03-sleep:sfx-fall-asleep',
} as const;

export const BGM_LOOP: LoopSpec = {
  bpm: 66,
  beats: 16,
  parts: [
    {
      instrument: 'bell',
      gain: 0.55,
      notes: 'C5:2 F5:2 A5:2 G5:2 F5:2 D5:2 E5:2 G5:2',
    },
    { instrument: 'pad', gain: 0.4, notes: 'F3+A3+C4:4 D3+F3+A3:4 Bb2+D3+F3:4 C3+E3+G3:4' },
  ],
};

function renderBgm(sampleRate: number): Float32Array {
  return renderLoop(sampleRate, BGM_LOOP);
}

/** 眼皮越沉越响、越快的心跳循环。 */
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
    0.9,
    [
      { samples: beat(1), at: 0 },
      { samples: beat(0.65), at: 0.2 },
    ],
    { loop: true },
  );
}

function renderEyePop(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.1, [
    { samples: tone(sampleRate, { from: 500, to: 900, duration: 0.07, decay: 0.025 }) },
    { samples: noise(sampleRate, { duration: 0.03, highpass: 2500, decay: 0.008, gain: 0.4, seed: 51 }) },
  ]);
}

function renderYawn(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.85, [
    {
      samples: tone(sampleRate, {
        from: 420,
        to: 180,
        duration: 0.75,
        attack: 0.12,
        release: 0.3,
        vibratoRate: 5,
        vibratoDepth: 0.02,
      }),
    },
    {
      samples: tone(sampleRate, {
        wave: 'triangle',
        from: 210,
        to: 90,
        duration: 0.75,
        attack: 0.12,
        release: 0.3,
        gain: 0.4,
      }),
    },
  ]);
}

function renderFallAsleep(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 1.1, [
    { samples: tone(sampleRate, { from: 300, to: 80, duration: 1, attack: 0.05, release: 0.5 }) },
    {
      samples: noise(sampleRate, {
        duration: 0.9,
        lowpass: 500,
        attack: 0.1,
        release: 0.5,
        gain: 0.5,
        seed: 52,
      }),
    },
  ]);
}

export const LEVEL_SOUNDS: readonly SoundDefinition[] = [
  defineSound({ id: SOUND_SLOTS.bgm, kind: 'music', volume: 0.45, render: renderBgm }),
  defineSound({ id: SOUND_SLOTS.heartbeat, kind: 'ambience', volume: 0.8, render: renderHeartbeat }),
  defineSound({ id: SOUND_SLOTS.eyePop, kind: 'sfx', volume: 0.6, render: renderEyePop }),
  defineSound({ id: SOUND_SLOTS.yawn, kind: 'sfx', volume: 0.5, render: renderYawn }),
  defineSound({ id: SOUND_SLOTS.fallAsleep, kind: 'sfx', volume: 0.7, render: renderFallAsleep }),
];

