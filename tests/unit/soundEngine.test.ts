import { afterEach, describe, expect, it, vi } from 'vitest';
import { SoundEngine } from '../../src/shared/audio/soundEngine';
import { tone } from '../../src/shared/audio/synth';
import { defineSound } from '../../src/shared/audio/types';

const SAMPLE_RATE = 44_100;

class FakeGainParam {
  public value = 1;
  public setValueAtTime(value: number): this {
    this.value = value;
    return this;
  }
  public linearRampToValueAtTime(value: number): this {
    this.value = value;
    return this;
  }
  public setTargetAtTime(value: number): this {
    this.value = value;
    return this;
  }
  public cancelScheduledValues(): this {
    return this;
  }
}

class FakeGainNode {
  public readonly gain = new FakeGainParam();
  public connect(node: unknown): unknown {
    return node;
  }
  public disconnect(): void {}
}

class FakeBufferSource {
  public buffer: { length: number } | null = null;
  public loop = false;
  public readonly playbackRate = {
    value: 1,
    setTargetAtTime(value: number): void {
      this.value = value;
    },
  };
  public started = false;
  public stopped = false;
  public onended: (() => void) | null = null;
  public connect(node: unknown): unknown {
    return node;
  }
  public start(): void {
    this.started = true;
  }
  public stop(): void {
    this.stopped = true;
  }
}

class FakeAudioContext {
  public state: 'suspended' | 'running' = 'running';
  public readonly sampleRate = SAMPLE_RATE;
  public currentTime = 0;
  public readonly destination = {};
  public readonly sources: FakeBufferSource[] = [];
  public readonly gains: FakeGainNode[] = [];
  public resumeCalls = 0;
  public decodeCalls = 0;

  public createGain(): FakeGainNode {
    const gain = new FakeGainNode();
    this.gains.push(gain);
    return gain;
  }

  public createBuffer(_channels: number, length: number, sampleRate: number) {
    const data = new Float32Array(length);
    return { length, sampleRate, getChannelData: () => data };
  }

  public createBufferSource(): FakeBufferSource {
    const source = new FakeBufferSource();
    this.sources.push(source);
    return source;
  }

  public resume(): Promise<void> {
    this.resumeCalls += 1;
    this.state = 'running';
    return Promise.resolve();
  }

  public suspend(): Promise<void> {
    this.state = 'suspended';
    return Promise.resolve();
  }

  public addEventListener(): void {}

  public decodeAudioData(): Promise<{ length: number }> {
    this.decodeCalls += 1;
    return Promise.resolve({ length: 7 });
  }
}

const sfx = defineSound({
  id: 'test:sfx',
  kind: 'sfx',
  volume: 0.5,
  render: (sampleRate) => tone(sampleRate, { from: 440, duration: 0.1 }),
});
const music = defineSound({
  id: 'test:music',
  kind: 'music',
  render: (sampleRate) => tone(sampleRate, { from: 220, duration: 0.5 }),
});
const sfxLength = Math.round(0.1 * SAMPLE_RATE);

function createEngine(): { engine: SoundEngine; context: FakeAudioContext; created: () => number } {
  const context = new FakeAudioContext();
  let created = 0;
  const engine = new SoundEngine(() => {
    created += 1;
    return context as unknown as AudioContext;
  });
  engine.register([sfx, music]);
  return { engine, context, created: () => created };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('sound engine', () => {
  it('没有用户手势时不创建音频上下文', () => {
    const { engine, context, created } = createEngine();

    expect(() => engine.play('test:sfx')).not.toThrow();
    expect(created()).toBe(0);
    expect(context.sources).toHaveLength(0);
  });

  it('解锁后播放会启动音源并使用合成缓冲', () => {
    const { engine, context, created } = createEngine();

    engine.unlock();
    engine.play('test:sfx');

    expect(created()).toBe(1);
    expect(context.sources).toHaveLength(1);
    expect(context.sources[0]?.started).toBe(true);
    expect(context.sources[0]?.buffer?.length).toBe(sfxLength);
  });

  it('未登记的槽位只警告一次，不抛错', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { engine, context } = createEngine();
    engine.unlock();

    expect(() => {
      engine.play('test:missing');
      engine.play('test:missing');
    }).not.toThrow();
    expect(context.sources).toHaveLength(0);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('同一槽位在极短时间内只触发一次', () => {
    const { engine, context } = createEngine();
    engine.unlock();

    engine.play('test:sfx');
    engine.play('test:sfx');

    expect(context.sources).toHaveLength(1);
  });

  it('循环可以调速、调音量并在停止时收尾', () => {
    const { engine, context } = createEngine();
    engine.unlock();

    engine.startLoop('test:music');
    const [source] = context.sources;
    expect(source?.loop).toBe(true);
    expect(source?.started).toBe(true);

    engine.setLoop('test:music', { rate: 1.5, volume: 0.3 });
    expect(source?.playbackRate.value).toBe(1.5);

    engine.stopLoop('test:music');
    expect(source?.stopped).toBe(true);

    engine.startLoop('test:music');
    expect(context.sources).toHaveLength(2);
    expect(context.sources[1]?.started).toBe(true);
  });

  it('上下文挂起时循环进入等待，恢复后自动开始', async () => {
    const { engine, context } = createEngine();
    engine.unlock();
    context.state = 'suspended';

    engine.startLoop('test:music');
    expect(context.sources).toHaveLength(0);

    await vi.waitFor(() => expect(context.sources).toHaveLength(1));
    expect(context.sources[0]?.started).toBe(true);
  });

  it('静音时主音量归零，并且不再播放一次性音效', () => {
    const { engine, context } = createEngine();
    engine.unlock();

    engine.setMuted(true);
    expect(engine.isMuted()).toBe(true);
    expect(context.gains[0]?.gain.value).toBe(0);

    engine.play('test:sfx');
    expect(context.sources).toHaveLength(0);

    engine.setMuted(false);
    expect(context.gains[0]?.gain.value).toBeGreaterThan(0);
  });

  it('正式音频加载失败时回退到占位音', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { engine, context } = createEngine();
    engine.register([
      defineSound({
        id: 'test:file',
        kind: 'sfx',
        fileUrl: '/missing.wav',
        render: (sampleRate) => tone(sampleRate, { from: 440, duration: 0.1 }),
      }),
    ]);
    engine.unlock();

    engine.play('test:file');

    await vi.waitFor(() => expect(context.sources).toHaveLength(1));
    expect(context.sources[0]?.buffer?.length).toBe(sfxLength);
    expect(warn).toHaveBeenCalled();
  });

  it('正式音频加载成功时优先使用文件', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) }),
    );
    const { engine, context } = createEngine();
    engine.register([
      defineSound({
        id: 'test:file',
        kind: 'sfx',
        fileUrl: '/present.wav',
        render: (sampleRate) => tone(sampleRate, { from: 440, duration: 0.1 }),
      }),
    ]);
    engine.unlock();

    engine.play('test:file');

    await vi.waitFor(() => expect(context.sources).toHaveLength(1));
    expect(context.decodeCalls).toBe(1);
    expect(context.sources[0]?.buffer?.length).toBe(7);
  });

  it('离开关卡时停止全部循环', () => {
    const { engine, context } = createEngine();
    engine.unlock();
    engine.startLoop('test:music');
    engine.startLoop('test:music');

    engine.stopLoops();

    expect(context.sources.every((source) => source.stopped)).toBe(true);
  });
});