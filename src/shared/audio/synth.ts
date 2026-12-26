/**
 * 纯函数音频合成工具。
 *
 * 这里的函数只做数学运算：输入采样率，输出单声道 PCM（Float32Array）。
 * 不依赖 Web Audio、DOM 或 Phaser，因此可以在 Node 里直接单测。
 * 正式音频接入后由 soundEngine 优先播放文件，这里只负责占位音。
 */

export type Wave = 'sine' | 'triangle' | 'square' | 'sawtooth';

export interface ToneSpec {
  /** 波形，默认正弦。 */
  readonly wave?: Wave;
  /** 起始频率（Hz）。 */
  readonly from: number;
  /** 结束频率（Hz）；省略则保持不变，填写时按指数滑音。 */
  readonly to?: number;
  /** 时长（秒）。 */
  readonly duration: number;
  /** 峰值音量 0–1，默认 1。 */
  readonly gain?: number;
  /** 起音时间（秒），默认 0.004。 */
  readonly attack?: number;
  /** 收尾淡出时间（秒），默认 0.02。 */
  readonly release?: number;
  /** 指数衰减时间常数（秒）；省略则音量保持到收尾。 */
  readonly decay?: number;
  /** 颤音频率（Hz）。 */
  readonly vibratoRate?: number;
  /** 颤音深度（相对频率的比例）。 */
  readonly vibratoDepth?: number;
}

export interface NoiseSpec {
  /** 时长（秒）。 */
  readonly duration: number;
  /** 峰值音量 0–1，默认 1。 */
  readonly gain?: number;
  /** 起音时间（秒），默认 0.002。 */
  readonly attack?: number;
  /** 收尾淡出时间（秒），默认 0.02。 */
  readonly release?: number;
  /** 指数衰减时间常数（秒）；省略则音量保持到收尾。 */
  readonly decay?: number;
  /** 一阶低通截止频率（Hz）。 */
  readonly lowpass?: number;
  /** 一阶高通截止频率（Hz）。 */
  readonly highpass?: number;
  /** 随机种子；相同种子得到完全相同的噪声。 */
  readonly seed?: number;
}

export interface Layer {
  readonly samples: Float32Array;
  /** 起始时间（秒），默认 0。 */
  readonly at?: number;
  readonly gain?: number;
}

export interface MixOptions {
  /** 循环缓冲：超出末尾的尾音绕回开头，保证无缝循环。 */
  readonly loop?: boolean;
  /** 归一化到的峰值，默认 0.9。 */
  readonly peak?: number;
  /** 非循环缓冲结尾的淡出时间（秒），默认 0.005。 */
  readonly fadeOut?: number;
}

const TWO_PI = Math.PI * 2;
const DEFAULT_PEAK = 0.9;

function sampleCount(sampleRate: number, seconds: number): number {
  return Math.max(1, Math.round(seconds * sampleRate));
}

function envelope(t: number, duration: number, attack: number, release: number): number {
  let value = 1;
  if (attack > 0 && t < attack) {
    value = t / attack;
  }
  const tail = duration - t;
  if (release > 0 && tail < release) {
    value *= Math.max(0, tail / release);
  }
  return value;
}

function sampleWave(wave: Wave, phase: number): number {
  switch (wave) {
    case 'triangle':
      return 1 - 4 * Math.abs(phase - 0.5);
    case 'square':
      return phase < 0.5 ? 1 : -1;
    case 'sawtooth':
      return 2 * phase - 1;
    case 'sine':
    default:
      return Math.sin(TWO_PI * phase);
  }
}

/** 单个振荡器：支持滑音、颤音、起音、指数衰减与收尾淡出。 */
export function tone(sampleRate: number, spec: ToneSpec): Float32Array {
  const length = sampleCount(sampleRate, spec.duration);
  const out = new Float32Array(length);
  const wave = spec.wave ?? 'sine';
  const from = Math.max(1, spec.from);
  const to = Math.max(1, spec.to ?? spec.from);
  const gain = spec.gain ?? 1;
  const attack = spec.attack ?? 0.004;
  const release = spec.release ?? 0.02;
  const decay = spec.decay ?? 0;
  const vibratoRate = spec.vibratoRate ?? 0;
  const vibratoDepth = spec.vibratoDepth ?? 0;
  const glide = from === to ? 1 : Math.pow(to / from, 1 / length);
  const decayStep = decay > 0 ? Math.exp(-1 / (decay * sampleRate)) : 1;
  const hasVibrato = vibratoDepth > 0 && vibratoRate > 0;

  let frequency = from;
  let amplitude = gain;
  let phase = 0;
  for (let index = 0; index < length; index += 1) {
    const t = index / sampleRate;
    const current = hasVibrato
      ? frequency * (1 + vibratoDepth * Math.sin(TWO_PI * vibratoRate * t))
      : frequency;
    phase += current / sampleRate;
    phase -= Math.floor(phase);
    out[index] = sampleWave(wave, phase) * amplitude * envelope(t, spec.duration, attack, release);
    frequency *= glide;
    amplitude *= decayStep;
  }
  return out;
}

/** 确定性白噪声，可叠加一阶高通与低通；相同种子输出完全一致。 */
export function noise(sampleRate: number, spec: NoiseSpec): Float32Array {
  const length = sampleCount(sampleRate, spec.duration);
  const out = new Float32Array(length);
  const gain = spec.gain ?? 1;
  const attack = spec.attack ?? 0.002;
  const release = spec.release ?? 0.02;
  const decay = spec.decay ?? 0;
  const decayStep = decay > 0 ? Math.exp(-1 / (decay * sampleRate)) : 1;
  const lowpass = spec.lowpass ? 1 - Math.exp((-TWO_PI * spec.lowpass) / sampleRate) : 0;
  const highpass = spec.highpass ? 1 - Math.exp((-TWO_PI * spec.highpass) / sampleRate) : 0;

  let seed = (spec.seed ?? 1) >>> 0 || 1;
  let amplitude = gain;
  let lowState = 0;
  let highState = 0;
  for (let index = 0; index < length; index += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    let value = seed / 2147483648 - 1;
    if (highpass > 0) {
      highState += highpass * (value - highState);
      value -= highState;
    }
    if (lowpass > 0) {
      lowState += lowpass * (value - lowState);
      value = lowState;
    }
    out[index] = value * amplitude * envelope(index / sampleRate, spec.duration, attack, release);
    amplitude *= decayStep;
  }
  return out;
}

/** 对一段缓冲做一阶低通，用于柔化方波与锯齿波的毛刺。 */
export function lowpass(samples: Float32Array, sampleRate: number, cutoff: number): Float32Array {
  const coefficient = 1 - Math.exp((-TWO_PI * cutoff) / sampleRate);
  const out = new Float32Array(samples.length);
  let state = 0;
  for (let index = 0; index < samples.length; index += 1) {
    state += coefficient * ((samples[index] ?? 0) - state);
    out[index] = state;
  }
  return out;
}
/** 把若干层按起始时间叠加成一段缓冲，并归一化到指定峰值。 */
export function mixLayers(
  sampleRate: number,
  duration: number,
  layers: readonly Layer[],
  options: MixOptions = {},
): Float32Array {
  const length = sampleCount(sampleRate, duration);
  const out = new Float32Array(length);
  const loop = options.loop ?? false;

  for (const layer of layers) {
    const start = Math.round((layer.at ?? 0) * sampleRate);
    const gain = layer.gain ?? 1;
    for (let index = 0; index < layer.samples.length; index += 1) {
      let target = start + index;
      if (target >= length) {
        if (!loop) {
          break;
        }
        target %= length;
      }
      if (target < 0) {
        continue;
      }
      out[target] = (out[target] ?? 0) + (layer.samples[index] ?? 0) * gain;
    }
  }

  let peak = 0;
  for (let index = 0; index < length; index += 1) {
    const value = Math.abs(out[index] ?? 0);
    if (value > peak) {
      peak = value;
    }
  }
  if (peak > 1e-6) {
    const scale = (options.peak ?? DEFAULT_PEAK) / peak;
    for (let index = 0; index < length; index += 1) {
      out[index] = (out[index] ?? 0) * scale;
    }
  }

  if (!loop) {
    const fadeSamples = Math.min(length, Math.round((options.fadeOut ?? 0.005) * sampleRate));
    for (let index = 0; index < fadeSamples; index += 1) {
      const target = length - 1 - index;
      out[target] = (out[target] ?? 0) * (index / fadeSamples);
    }
  }
  return out;
}

export type Instrument =
  | 'pluck'
  | 'bell'
  | 'pad'
  | 'bass'
  | 'lead'
  | 'kick'
  | 'hat'
  | 'snare';

const NOTE_SEMITONES: Readonly<Record<string, number>> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

/** 音名转频率，例如 `C4` 为中央 C，`F#5`、`Bb3` 也支持。 */
export function noteToHz(name: string): number {
  const match = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!match) {
    throw new Error(`无法识别的音名：${name}`);
  }
  const base = NOTE_SEMITONES[match[1] as string];
  const accidental = match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0;
  const midi = 12 * (Number(match[3]) + 1) + (base ?? 0) + accidental;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** 简易乐器音色；seconds 为音符时值，决定衰减与尾音长度。 */
export function renderNote(
  sampleRate: number,
  instrument: Instrument,
  hz: number,
  seconds: number,
): Float32Array {
  switch (instrument) {
    case 'pluck':
      return mixLayers(
        sampleRate,
        seconds + 0.5,
        [
          {
            samples: tone(sampleRate, {
              wave: 'triangle',
              from: hz,
              duration: seconds + 0.5,
              decay: seconds * 0.6 + 0.12,
              release: 0.08,
              gain: 0.8,
            }),
          },
          {
            samples: tone(sampleRate, {
              from: hz * 2,
              duration: Math.min(seconds + 0.25, 0.5),
              decay: 0.1,
              release: 0.05,
              gain: 0.18,
            }),
          },
        ],
        { peak: 1 },
      );
    case 'bell':
      return mixLayers(
        sampleRate,
        seconds + 1.1,
        [
          {
            samples: tone(sampleRate, {
              from: hz,
              duration: seconds + 1.1,
              decay: seconds * 0.5 + 0.28,
              release: 0.1,
              gain: 0.7,
            }),
          },
          {
            samples: tone(sampleRate, {
              from: hz * 2,
              duration: seconds + 0.5,
              decay: 0.2,
              release: 0.08,
              gain: 0.22,
            }),
          },
          {
            samples: tone(sampleRate, {
              from: hz * 4,
              duration: 0.25,
              decay: 0.06,
              release: 0.05,
              gain: 0.1,
            }),
          },
        ],
        { peak: 1 },
      );
    case 'pad':
      return mixLayers(
        sampleRate,
        seconds + 0.35,
        [
          {
            samples: tone(sampleRate, {
              from: hz,
              duration: seconds + 0.35,
              attack: 0.18,
              release: 0.4,
              gain: 0.6,
            }),
          },
          {
            samples: tone(sampleRate, {
              wave: 'triangle',
              from: hz * 1.004,
              duration: seconds + 0.35,
              attack: 0.18,
              release: 0.4,
              gain: 0.35,
            }),
          },
        ],
        { peak: 1 },
      );
    case 'bass':
      return mixLayers(
        sampleRate,
        seconds,
        [
          {
            samples: tone(sampleRate, {
              from: hz,
              duration: seconds,
              decay: seconds * 0.9 + 0.1,
              release: 0.03,
              gain: 0.9,
            }),
          },
          {
            samples: tone(sampleRate, {
              wave: 'triangle',
              from: hz,
              duration: seconds,
              decay: 0.2,
              release: 0.03,
              gain: 0.25,
            }),
          },
        ],
        { peak: 1 },
      );
    case 'lead':
      return mixLayers(
        sampleRate,
        seconds,
        [
          {
            samples: lowpass(
              tone(sampleRate, {
                wave: 'square',
                from: hz,
                duration: seconds,
                decay: seconds * 0.8 + 0.1,
                release: 0.04,
                gain: 0.28,
              }),
              sampleRate,
              2400,
            ),
          },
          {
            samples: tone(sampleRate, {
              wave: 'triangle',
              from: hz,
              duration: seconds,
              decay: seconds * 0.8 + 0.1,
              release: 0.04,
              gain: 0.5,
            }),
          },
        ],
        { peak: 1 },
      );
    case 'kick':
      return tone(sampleRate, {
        from: 150,
        to: 42,
        duration: 0.2,
        decay: 0.07,
        attack: 0.002,
        gain: 1,
      });
    case 'hat':
      return noise(sampleRate, {
        duration: 0.05,
        highpass: 7000,
        decay: 0.014,
        gain: 1,
      });
    case 'snare':
    default:
      return mixLayers(
        sampleRate,
        0.16,
        [
          { samples: noise(sampleRate, { duration: 0.16, highpass: 1800, decay: 0.05, gain: 0.8 }) },
          { samples: tone(sampleRate, { from: 200, to: 140, duration: 0.1, decay: 0.04, gain: 0.6 }) },
        ],
        { peak: 1 },
      );
  }
}

export interface SequencePart {
  readonly instrument: Instrument;
  readonly gain?: number;
  /**
   * 顺序记谱：`音名:拍数`，和弦用 `+` 连接，休止符写 `-`。
   * 例如 `C5:1 E5:1 G5:2 -:2 C4+E4+G4:4`。
   */
  readonly notes?: string;
  /** 打击乐网格：`x` 敲击、`X` 重音、`-` 休止；每格占 step 拍。 */
  readonly grid?: string;
  /** 网格每格拍数，默认 0.5。 */
  readonly step?: number;
}

export interface LoopSpec {
  readonly bpm: number;
  /** 循环总拍数。 */
  readonly beats: number;
  readonly parts: readonly SequencePart[];
  readonly peak?: number;
}

interface NoteToken {
  readonly names: readonly string[];
  readonly beats: number;
}

function parseNotes(notes: string): NoteToken[] {
  return notes
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 0)
    .map((token) => {
      const [names, length] = token.split(':');
      const beats = Number(length);
      if (!names || !Number.isFinite(beats) || beats <= 0) {
        throw new Error(`无法识别的音符：${token}`);
      }
      return { names: names === '-' ? [] : names.split('+'), beats };
    });
}

/** 把一段记谱重复若干次，便于写固定音型的低音与琶音。 */
export function repeat(pattern: string, times: number): string {
  return Array.from({ length: times }, () => pattern).join(' ');
}

/** 某个声部占用的拍数，用于校验循环长度是否与各声部一致。 */
export function getPartBeats(part: SequencePart): number {
  if (part.notes) {
    return parseNotes(part.notes).reduce((sum, token) => sum + token.beats, 0);
  }
  if (part.grid) {
    return part.grid.replace(/\s/g, '').length * (part.step ?? 0.5);
  }
  return 0;
}

/** 把若干声部渲染成一段可无缝循环的音乐缓冲。 */
export function renderLoop(sampleRate: number, spec: LoopSpec): Float32Array {
  const secondsPerBeat = 60 / spec.bpm;
  const layers: Layer[] = [];

  for (const part of spec.parts) {
    const gain = part.gain ?? 1;
    if (part.notes) {
      let beat = 0;
      for (const token of parseNotes(part.notes)) {
        for (const name of token.names) {
          layers.push({
            samples: renderNote(sampleRate, part.instrument, noteToHz(name), token.beats * secondsPerBeat),
            at: beat * secondsPerBeat,
            gain,
          });
        }
        beat += token.beats;
      }
    }
    if (part.grid) {
      const step = part.step ?? 0.5;
      Array.from(part.grid).forEach((char, index) => {
        if (char !== 'x' && char !== 'X') {
          return;
        }
        layers.push({
          samples: renderNote(sampleRate, part.instrument, 0, step * secondsPerBeat),
          at: index * step * secondsPerBeat,
          gain: char === 'X' ? gain * 1.25 : gain,
        });
      });
    }
  }

  return mixLayers(sampleRate, spec.beats * secondsPerBeat, layers, {
    loop: true,
    ...(spec.peak === undefined ? {} : { peak: spec.peak }),
  });
}

