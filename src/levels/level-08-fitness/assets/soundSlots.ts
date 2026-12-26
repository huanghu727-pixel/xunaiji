import { mixLayers, noise, renderLoop, tone, type LoopSpec } from '../../../shared/audio/synth';
import { defineSound, type SoundDefinition } from '../../../shared/audio/types';

/**
 * 本关的可听槽位。
 *
 * 玩法只引用 SOUND_SLOTS；占位合成、正式音频映射都集中在这里。
 * 正式音频接入：在对应条目补上 fileUrl，引擎优先播放文件，失败时回退到占位音。
 */
export const SOUND_SLOTS = {
  bgm: 'level-08-fitness:bgm-main',
  heartbeat: 'level-08-fitness:amb-heartbeat',
  lift: 'level-08-fitness:sfx-lift',
  drop: 'level-08-fitness:sfx-drop',
} as const;

export const BGM_LOOP: LoopSpec = {
  bpm: 138,
  beats: 16,
  parts: [
    {
      instrument: 'lead',
      gain: 0.4,
      notes:
        'C5:0.5 E5:0.5 G5:1 E5:0.5 G5:0.5 C6:1 B4:0.5 D5:0.5 G5:1 D5:0.5 G5:0.5 B5:1 A4:0.5 C5:0.5 E5:1 C5:0.5 E5:0.5 A5:1 F4:0.5 A4:0.5 C5:1 A4:0.5 C5:0.5 F5:1',
    },
    {
      instrument: 'bass',
      gain: 0.7,
      notes:
        'C3:1 C3:0.5 C3:0.5 G2:1 G2:1 G2:1 G2:0.5 G2:0.5 D3:1 D3:1 A2:1 A2:0.5 A2:0.5 E3:1 E3:1 F2:1 F2:0.5 F2:0.5 C3:1 C3:1',
    },
    { instrument: 'kick', gain: 0.55, grid: 'x---x---x---x---', step: 1 },
    { instrument: 'snare', gain: 0.35, grid: '-x-x-x-x-x-x-x-x', step: 1 },
    { instrument: 'hat', gain: 0.22, grid: '-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x', step: 0.5 },
  ],
};

function renderBgm(sampleRate: number): Float32Array {
  return renderLoop(sampleRate, BGM_LOOP);
}

/** 体力越低越响、越快的心跳循环。 */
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
    0.7,
    [
      { samples: beat(1), at: 0 },
      { samples: beat(0.65), at: 0.2 },
    ],
    { loop: true },
  );
}

function renderLift(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.12, [
    { samples: tone(sampleRate, { wave: 'triangle', from: 240, to: 320, duration: 0.07, decay: 0.03 }) },
    { samples: tone(sampleRate, { from: 1800, duration: 0.05, decay: 0.012, gain: 0.3 }) },
    { samples: noise(sampleRate, { duration: 0.03, highpass: 4000, decay: 0.008, gain: 0.3, seed: 101 }) },
  ]);
}

function renderDrop(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 1.3, [
    { samples: tone(sampleRate, { from: 400, to: 80, duration: 0.5, attack: 0.05, release: 0.1, gain: 0.4 }) },
    { samples: tone(sampleRate, { from: 95, to: 40, duration: 0.4, decay: 0.12 }), at: 0.55 },
    { samples: noise(sampleRate, { duration: 0.3, lowpass: 1800, decay: 0.09, gain: 0.8, seed: 102 }), at: 0.55 },
    { samples: tone(sampleRate, { from: 520, duration: 0.7, decay: 0.18, gain: 0.35 }), at: 0.55 },
    { samples: tone(sampleRate, { from: 1370, duration: 0.45, decay: 0.1, gain: 0.2 }), at: 0.55 },
  ]);
}

export const LEVEL_SOUNDS: readonly SoundDefinition[] = [
  defineSound({ id: SOUND_SLOTS.bgm, kind: 'music', volume: 0.4, render: renderBgm }),
  defineSound({ id: SOUND_SLOTS.heartbeat, kind: 'ambience', volume: 0.8, render: renderHeartbeat }),
  defineSound({ id: SOUND_SLOTS.lift, kind: 'sfx', volume: 0.6, render: renderLift }),
  defineSound({ id: SOUND_SLOTS.drop, kind: 'sfx', volume: 0.85, render: renderDrop }),
];

