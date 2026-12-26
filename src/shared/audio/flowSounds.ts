import { sound } from './soundEngine';
import { lowpass, mixLayers, noise, noteToHz, renderNote, tone, type Layer } from './synth';
import { defineSound, type SoundDefinition } from './types';

/**
 * 流程层与界面共用的声音槽位。
 *
 * 这些声音不属于任何一关：按钮点击、标题出现、过关、失败、结局与倒计时。
 * 正式音频接入方式与关卡相同：补上 fileUrl，引擎优先播放文件。
 */
export const FLOW_SOUND_SLOTS = {
  uiClick: 'flow:ui-click',
  titleAppear: 'flow:title-appear',
  levelComplete: 'flow:level-complete',
  levelFail: 'flow:level-fail',
  ending: 'flow:ending',
  countdownTick: 'flow:countdown-tick',
} as const;

function bell(sampleRate: number, name: string, seconds: number): Float32Array {
  return renderNote(sampleRate, 'bell', noteToHz(name), seconds);
}

function renderUiClick(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.09, [
    { samples: tone(sampleRate, { from: 1180, to: 760, duration: 0.06, decay: 0.018, gain: 0.9 }) },
    {
      samples: noise(sampleRate, {
        duration: 0.02,
        highpass: 3000,
        decay: 0.006,
        gain: 0.35,
        seed: 11,
      }),
    },
  ]);
}

function renderTitleAppear(sampleRate: number): Float32Array {
  const names = ['C5', 'E5', 'G5', 'C6'];
  return mixLayers(
    sampleRate,
    1.4,
    names.map((name, index) => ({
      samples: bell(sampleRate, name, 0.3),
      at: index * 0.09,
      gain: 0.7 + index * 0.08,
    })),
  );
}

function renderLevelComplete(sampleRate: number): Float32Array {
  const layers: Layer[] = [
    { samples: bell(sampleRate, 'C5', 0.2), at: 0, gain: 0.7 },
    { samples: bell(sampleRate, 'E5', 0.2), at: 0.1, gain: 0.75 },
    { samples: bell(sampleRate, 'G5', 0.2), at: 0.2, gain: 0.8 },
    { samples: bell(sampleRate, 'C6', 0.8), at: 0.3 },
    { samples: renderNote(sampleRate, 'bass', noteToHz('C3'), 0.7), at: 0.3, gain: 0.7 },
  ];
  for (const name of ['E5', 'G5']) {
    layers.push({
      samples: renderNote(sampleRate, 'pad', noteToHz(name), 0.7),
      at: 0.3,
      gain: 0.35,
    });
  }
  return mixLayers(sampleRate, 1.9, layers);
}

function brassNote(
  sampleRate: number,
  hz: number,
  seconds: number,
  vibratoDepth: number,
): Float32Array {
  return mixLayers(
    sampleRate,
    seconds,
    [
      {
        samples: lowpass(
          tone(sampleRate, {
            wave: 'sawtooth',
            from: hz,
            duration: seconds,
            attack: 0.03,
            release: 0.07,
            vibratoRate: 5.5,
            vibratoDepth,
            gain: 0.5,
          }),
          sampleRate,
          1800,
        ),
      },
      {
        samples: tone(sampleRate, {
          wave: 'triangle',
          from: hz * 0.5,
          duration: seconds,
          attack: 0.03,
          release: 0.07,
          gain: 0.5,
        }),
      },
    ],
    { peak: 1 },
  );
}

/** 失败提示：两个下行音的短促“哇—哇”，总长约 0.6 秒。 */
function renderLevelFail(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.6, [
    { samples: brassNote(sampleRate, noteToHz('E4'), 0.18, 0), at: 0 },
    { samples: brassNote(sampleRate, noteToHz('C4'), 0.38, 0.02), at: 0.2 },
  ]);
}

function renderEnding(sampleRate: number): Float32Array {
  const lead = (name: string, seconds: number): Layer['samples'] =>
    renderNote(sampleRate, 'lead', noteToHz(name), seconds);
  const layers: Layer[] = [
    { samples: lead('C5', 0.16), at: 0, gain: 0.8 },
    { samples: lead('C5', 0.16), at: 0.2, gain: 0.8 },
    { samples: lead('C5', 0.16), at: 0.4, gain: 0.8 },
    { samples: lead('E5', 0.34), at: 0.6, gain: 0.9 },
    { samples: lead('G5', 0.34), at: 1.0, gain: 0.9 },
    { samples: bell(sampleRate, 'C6', 1.1), at: 1.4 },
    { samples: renderNote(sampleRate, 'bass', noteToHz('C3'), 1.1), at: 1.4, gain: 0.8 },
  ];
  for (const name of ['C4', 'E4', 'G4']) {
    layers.push({
      samples: renderNote(sampleRate, 'pad', noteToHz(name), 1.1),
      at: 1.4,
      gain: 0.4,
    });
  }
  return mixLayers(sampleRate, 3, layers);
}

function renderCountdownTick(sampleRate: number): Float32Array {
  return mixLayers(sampleRate, 0.08, [
    { samples: tone(sampleRate, { from: 1320, to: 1100, duration: 0.05, decay: 0.014, gain: 0.9 }) },
    { samples: tone(sampleRate, { from: 660, duration: 0.03, decay: 0.008, gain: 0.4 }) },
  ]);
}

export const FLOW_SOUNDS: readonly SoundDefinition[] = [
  defineSound({
    id: FLOW_SOUND_SLOTS.uiClick,
    kind: 'sfx',
    volume: 0.5,
    render: renderUiClick,
  }),
  defineSound({
    id: FLOW_SOUND_SLOTS.titleAppear,
    kind: 'sfx',
    volume: 0.55,
    render: renderTitleAppear,
  }),
  defineSound({
    id: FLOW_SOUND_SLOTS.levelComplete,
    kind: 'sfx',
    volume: 0.8,
    render: renderLevelComplete,
  }),
  defineSound({
    id: FLOW_SOUND_SLOTS.levelFail,
    kind: 'sfx',
    volume: 0.7,
    render: renderLevelFail,
  }),
  defineSound({
    id: FLOW_SOUND_SLOTS.ending,
    kind: 'sfx',
    volume: 0.8,
    render: renderEnding,
  }),
  defineSound({
    id: FLOW_SOUND_SLOTS.countdownTick,
    kind: 'sfx',
    volume: 0.5,
    render: renderCountdownTick,
  }),
];

export function registerFlowSounds(): void {
  sound.register(FLOW_SOUNDS);
}
