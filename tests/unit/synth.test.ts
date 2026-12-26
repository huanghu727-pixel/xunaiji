import { describe, expect, it } from 'vitest';
import {
  getPartBeats,
  mixLayers,
  noise,
  noteToHz,
  renderLoop,
  renderNote,
  repeat,
  tone,
} from '../../src/shared/audio/synth';

const SAMPLE_RATE = 44_100;

function peakOf(samples: Float32Array): number {
  let peak = 0;
  for (const value of samples) {
    peak = Math.max(peak, Math.abs(value));
  }
  return peak;
}

function zeroCrossings(samples: Float32Array): number {
  let count = 0;
  for (let index = 1; index < samples.length; index += 1) {
    const previous = samples[index - 1] ?? 0;
    const current = samples[index] ?? 0;
    if ((previous < 0 && current >= 0) || (previous >= 0 && current < 0)) {
      count += 1;
    }
  }
  return count;
}

describe('audio synth', () => {
  it('把音名换算成标准音高', () => {
    expect(noteToHz('A4')).toBeCloseTo(440, 6);
    expect(noteToHz('C4')).toBeCloseTo(261.63, 2);
    expect(noteToHz('Bb3')).toBeCloseTo(233.08, 2);
    expect(noteToHz('F#5')).toBeCloseTo(739.99, 2);
    expect(() => noteToHz('H4')).toThrow();
  });

  it('单音时长正确、全部有限，并从静音起止', () => {
    const samples = tone(SAMPLE_RATE, { from: 440, duration: 0.25 });

    expect(samples.length).toBe(Math.round(0.25 * SAMPLE_RATE));
    expect(Array.from(samples).every(Number.isFinite)).toBe(true);
    expect(Math.abs(samples[0] ?? 1)).toBeLessThan(0.05);
    expect(Math.abs(samples[samples.length - 1] ?? 1)).toBeLessThan(0.05);
    expect(peakOf(samples)).toBeGreaterThan(0.5);
  });

  it('滑音让后半段的过零次数多于前半段', () => {
    const samples = tone(SAMPLE_RATE, {
      from: 200,
      to: 800,
      duration: 0.4,
      attack: 0,
      release: 0,
    });
    const half = Math.floor(samples.length / 2);

    expect(zeroCrossings(samples.subarray(half))).toBeGreaterThan(
      zeroCrossings(samples.subarray(0, half)),
    );
  });

  it('噪声由种子决定，可完全复现', () => {
    const first = noise(SAMPLE_RATE, { duration: 0.1, seed: 5 });
    const second = noise(SAMPLE_RATE, { duration: 0.1, seed: 5 });
    const other = noise(SAMPLE_RATE, { duration: 0.1, seed: 6 });

    expect(Array.from(first)).toEqual(Array.from(second));
    expect(Array.from(first)).not.toEqual(Array.from(other));
  });

  it('混音会归一化，循环模式把尾音绕回开头', () => {
    const layer = tone(SAMPLE_RATE, { from: 440, duration: 0.5, attack: 0, release: 0 });
    const head = Math.round(0.05 * SAMPLE_RATE);

    const loop = mixLayers(SAMPLE_RATE, 0.25, [{ samples: layer, at: 0.2 }], { loop: true });
    expect(loop.length).toBe(Math.round(0.25 * SAMPLE_RATE));
    expect(peakOf(loop)).toBeCloseTo(0.9, 5);
    expect(peakOf(loop.subarray(0, head))).toBeGreaterThan(0.1);

    const cut = mixLayers(SAMPLE_RATE, 0.25, [{ samples: layer, at: 0.2 }]);
    expect(peakOf(cut.subarray(0, head))).toBe(0);
  });

  it('循环首尾衔接处没有突变', () => {
    const samples = renderLoop(SAMPLE_RATE, {
      bpm: 120,
      beats: 4,
      parts: [{ instrument: 'pluck', notes: 'C5:1 E5:1 G5:2' }],
    });
    let maxStep = 0;
    for (let index = 1; index < samples.length; index += 1) {
      maxStep = Math.max(maxStep, Math.abs((samples[index] ?? 0) - (samples[index - 1] ?? 0)));
    }
    const seam = Math.abs((samples[0] ?? 0) - (samples[samples.length - 1] ?? 0));

    expect(samples.length).toBe(Math.round(2 * SAMPLE_RATE));
    expect(seam).toBeLessThanOrEqual(maxStep * 1.01 + 1e-6);
  });

  it('计算声部拍数并支持重复记谱', () => {
    expect(getPartBeats({ instrument: 'pluck', notes: 'C5:1 E5:1 G5:2' })).toBe(4);
    expect(getPartBeats({ instrument: 'kick', grid: 'x---', step: 1 })).toBe(4);
    expect(getPartBeats({ instrument: 'hat', grid: '-x-x', step: 0.5 })).toBe(2);
    expect(repeat('E2:0.5', 3)).toBe('E2:0.5 E2:0.5 E2:0.5');
  });

  it('每种乐器都能渲染出有限且非静音的缓冲', () => {
    for (const instrument of ['pluck', 'bell', 'pad', 'bass', 'lead', 'kick', 'hat', 'snare'] as const) {
      const samples = renderNote(SAMPLE_RATE, instrument, 440, 0.3);
      expect(Array.from(samples).every(Number.isFinite)).toBe(true);
      expect(peakOf(samples)).toBeGreaterThan(0.05);
    }
  });

  it('无法识别的记谱会报错', () => {
    expect(() =>
      renderLoop(SAMPLE_RATE, {
        bpm: 120,
        beats: 4,
        parts: [{ instrument: 'pluck', notes: 'H5:1' }],
      }),
    ).toThrow();
    expect(() =>
      renderLoop(SAMPLE_RATE, {
        bpm: 120,
        beats: 4,
        parts: [{ instrument: 'pluck', notes: 'C5' }],
      }),
    ).toThrow();
  });
});