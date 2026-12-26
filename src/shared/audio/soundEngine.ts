import type { SoundDefinition } from './types';

export interface PlayOptions {
  /** 相对槽位默认音量的倍率。 */
  readonly volume?: number;
  /** 播放速率（音高），1 为原速。 */
  readonly rate?: number;
}

export interface LoopOptions {
  readonly volume?: number;
  readonly rate?: number;
}

interface CachedBuffer {
  readonly definition: SoundDefinition;
  readonly buffer: AudioBuffer;
}

interface ActiveLoop {
  readonly source: AudioBufferSourceNode;
  readonly gain: GainNode;
  volume: number;
  rate: number;
}

type AudioContextConstructor = new (options?: AudioContextOptions) => AudioContext;

const MASTER_GAIN = 0.8;
const SFX_GAIN = 0.9;
const MUSIC_GAIN = 0.6;
/** 浏览器解锁后，排队等待的一次性音效最长保留时间。 */
const ONE_SHOT_QUEUE_WINDOW_MS = 350;
/** 同一槽位两次触发的最小间隔，避免同一帧内叠成爆音。 */
const MIN_RETRIGGER_MS = 35;
const MIN_RATE = 0.25;
const MAX_RATE = 4;

function clampVolume(value: number): number {
  if (!Number.isFinite(value)) {
    return 1;
  }
  return Math.min(1, Math.max(0, value));
}

function clampRate(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 1;
  }
  return Math.min(MAX_RATE, Math.max(MIN_RATE, value));
}

function now(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

function createBrowserAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const scope = globalThis as typeof globalThis & {
    webkitAudioContext?: AudioContextConstructor;
  };
  const Constructor = scope.AudioContext ?? scope.webkitAudioContext;
  if (!Constructor) {
    return null;
  }
  try {
    return new Constructor({ latencyHint: 'interactive' });
  } catch {
    try {
      return new Constructor();
    } catch {
      return null;
    }
  }
}

/**
 * 全局声音总线。
 *
 * - 关卡与流程层只通过稳定槽位 ID 调用，不接触文件或合成细节；
 * - 正式音频文件存在时优先播放，缺失或加载失败时回退到占位合成；
 * - 任何一步失败都只静默忽略，绝不让声音问题阻断玩法；
 * - 浏览器要求用户手势后才能出声，因此上下文在第一次手势时才创建。
 */
export class SoundEngine {
  private readonly definitions = new Map<string, SoundDefinition>();
  private readonly buffers = new Map<string, CachedBuffer>();
  private readonly fileLoads = new Map<string, Promise<AudioBuffer | null>>();
  private readonly failedFiles = new Set<string>();
  private readonly loops = new Map<string, ActiveLoop>();
  private readonly pendingLoops = new Map<string, LoopOptions>();
  private readonly lastPlayedAt = new Map<string, number>();
  private readonly warned = new Set<string>();
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private muted = false;
  private unlocked = false;
  private listenersInstalled = false;

  public constructor(
    private readonly createContext: () => AudioContext | null = createBrowserAudioContext,
  ) {}

  /** 登记槽位；同一个 ID 重复登记时以最后一次为准。 */
  public register(definitions: readonly SoundDefinition[]): void {
    for (const definition of definitions) {
      this.definitions.set(definition.id, definition);
    }
  }

  public has(id: string): boolean {
    return this.definitions.has(id);
  }

  /** 播放一次音效。未解锁、已静音或槽位缺失时静默忽略。 */
  public play(id: string, options: PlayOptions = {}): void {
    const definition = this.definitions.get(id);
    if (!definition) {
      this.warnOnce(`未登记的声音槽位：${id}`);
      return;
    }
    if (this.muted) {
      return;
    }
    const context = this.ensureContext();
    if (!context) {
      return;
    }

    const requestedAt = now();
    if (context.state !== 'running') {
      void this.resume(context).then(() => {
        if (context.state === 'running' && now() - requestedAt <= ONE_SHOT_QUEUE_WINDOW_MS) {
          this.startOneShot(definition, context, options, requestedAt);
        }
      });
      return;
    }
    this.startOneShot(definition, context, options, requestedAt);
  }

  /** 开始循环播放音乐或环境音；已在播放时只更新参数。 */
  public startLoop(id: string, options: LoopOptions = {}): void {
    const definition = this.definitions.get(id);
    if (!definition) {
      this.warnOnce(`未登记的声音槽位：${id}`);
      return;
    }
    const context = this.ensureContext();
    if (!context) {
      return;
    }
    if (this.loops.has(id)) {
      this.setLoop(id, options);
      return;
    }
    if (context.state !== 'running') {
      this.pendingLoops.set(id, options);
      void this.resume(context);
      return;
    }

    const buffer = this.getBuffer(definition, context);
    if (!buffer) {
      // 正式文件还在加载，加载结束后由 flushPendingLoops 接手。
      this.pendingLoops.set(id, options);
      void this.loadFile(definition, context);
      return;
    }
    this.beginLoop(definition, context, buffer, options);
  }

  /** 平滑调整循环的音量与音高；循环未开始时只记录待用参数。 */
  public setLoop(id: string, options: LoopOptions): void {
    const active = this.loops.get(id);
    if (!active) {
      if (this.pendingLoops.has(id)) {
        this.pendingLoops.set(id, options);
      }
      return;
    }
    const context = this.context;
    if (!context) {
      return;
    }
    if (options.volume !== undefined) {
      const volume = clampVolume(options.volume);
      if (volume !== active.volume) {
        active.volume = volume;
        active.gain.gain.setTargetAtTime(volume, context.currentTime, 0.06);
      }
    }
    if (options.rate !== undefined) {
      const rate = clampRate(options.rate);
      if (rate !== active.rate) {
        active.rate = rate;
        active.source.playbackRate.setTargetAtTime(rate, context.currentTime, 0.06);
      }
    }
  }

  public stopLoop(id: string): void {
    this.pendingLoops.delete(id);
    const active = this.loops.get(id);
    if (!active) {
      return;
    }
    this.loops.delete(id);
    const context = this.context;
    try {
      if (context) {
        active.gain.gain.cancelScheduledValues(context.currentTime);
        active.gain.gain.setTargetAtTime(0, context.currentTime, 0.04);
        active.source.stop(context.currentTime + 0.25);
      } else {
        active.source.stop();
      }
    } catch {
      // 已经停止的音源再次 stop 会抛错，忽略即可。
    }
    active.source.onended = () => {
      active.gain.disconnect();
    };
  }

  /** 停止所有循环并释放它们的缓冲；离开关卡时由流程层调用。 */
  public stopLoops(): void {
    for (const id of [...this.loops.keys()]) {
      this.stopLoop(id);
    }
    this.pendingLoops.clear();
    for (const [id, cached] of [...this.buffers]) {
      if (cached.definition.kind !== 'sfx') {
        this.buffers.delete(id);
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    const master = this.master;
    const context = this.context;
    if (!master || !context) {
      return;
    }
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setTargetAtTime(muted ? 0 : MASTER_GAIN, context.currentTime, 0.015);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /** 在用户手势中调用：创建或恢复音频上下文。 */
  public unlock(): void {
    this.unlocked = true;
    const context = this.ensureContext();
    if (context && context.state === 'suspended') {
      void this.resume(context);
    }
  }

  /** 监听首次手势与页面可见性；浏览器要求手势后才能出声。 */
  public installUnlockListeners(): void {
    if (this.listenersInstalled || typeof window === 'undefined') {
      return;
    }
    this.listenersInstalled = true;
    const events = ['pointerdown', 'keydown', 'touchend'] as const;
    for (const event of events) {
      window.addEventListener(event, this.handleGesture, { capture: true, passive: true });
    }
    document.addEventListener('visibilitychange', this.handleVisibility);
  }

  private readonly handleGesture = (): void => {
    this.unlock();
  };

  private readonly handleVisibility = (): void => {
    const context = this.context;
    if (!context) {
      return;
    }
    if (document.hidden) {
      void context.suspend().catch(() => undefined);
    } else if (this.unlocked) {
      void this.resume(context);
    }
  };

  private readonly handleStateChange = (): void => {
    this.flushPendingLoops();
  };

  private ensureContext(): AudioContext | null {
    if (this.context) {
      return this.context;
    }
    if (!this.unlocked) {
      return null;
    }
    const context = this.createContext();
    if (!context) {
      return null;
    }

    const master = context.createGain();
    master.gain.value = this.muted ? 0 : MASTER_GAIN;
    master.connect(context.destination);
    const sfxBus = context.createGain();
    sfxBus.gain.value = SFX_GAIN;
    sfxBus.connect(master);
    const musicBus = context.createGain();
    musicBus.gain.value = MUSIC_GAIN;
    musicBus.connect(master);

    this.context = context;
    this.master = master;
    this.sfxBus = sfxBus;
    this.musicBus = musicBus;
    context.addEventListener('statechange', this.handleStateChange);
    return context;
  }

  private resume(context: AudioContext): Promise<void> {
    return context
      .resume()
      .then(() => {
        this.flushPendingLoops();
      })
      .catch(() => {
        // 没有用户手势时浏览器会拒绝，保留待播循环等下一次手势。
      });
  }

  private getBuffer(definition: SoundDefinition, context: AudioContext): AudioBuffer | null {
    const cached = this.buffers.get(definition.id);
    if (cached && cached.definition === definition) {
      return cached.buffer;
    }
    if (definition.fileUrl && !this.failedFiles.has(definition.id)) {
      return null;
    }
    return this.renderBuffer(definition, context);
  }

  private renderBuffer(definition: SoundDefinition, context: AudioContext): AudioBuffer {
    const samples = definition.render(context.sampleRate);
    const buffer = context.createBuffer(1, Math.max(1, samples.length), context.sampleRate);
    buffer.getChannelData(0).set(samples);
    this.buffers.set(definition.id, { definition, buffer });
    return buffer;
  }

  private loadFile(
    definition: SoundDefinition,
    context: AudioContext,
  ): Promise<AudioBuffer | null> {
    const pending = this.fileLoads.get(definition.id);
    if (pending) {
      return pending;
    }
    const task = (async (): Promise<AudioBuffer | null> => {
      try {
        const response = await fetch(definition.fileUrl as string);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const buffer = await context.decodeAudioData(await response.arrayBuffer());
        this.buffers.set(definition.id, { definition, buffer });
        return buffer;
      } catch (error: unknown) {
        this.failedFiles.add(definition.id);
        console.warn(`[audio] 正式音频加载失败，改用占位音：${definition.id}`, error);
        return null;
      } finally {
        this.fileLoads.delete(definition.id);
        this.flushPendingLoops();
      }
    })();
    this.fileLoads.set(definition.id, task);
    return task;
  }

  private flushPendingLoops(): void {
    const context = this.context;
    if (!context || context.state !== 'running' || this.pendingLoops.size === 0) {
      return;
    }
    const pending = [...this.pendingLoops.entries()];
    this.pendingLoops.clear();
    for (const [id, options] of pending) {
      this.startLoop(id, options);
    }
  }

  private startOneShot(
    definition: SoundDefinition,
    context: AudioContext,
    options: PlayOptions,
    requestedAt: number,
  ): void {
    const buffer = this.getBuffer(definition, context);
    if (buffer) {
      this.emitOneShot(definition, context, buffer, options);
      return;
    }
    void this.loadFile(definition, context).then(() => {
      // 加载成功时得到文件缓冲，失败时 getBuffer 会回退到占位合成。
      const resolved = this.getBuffer(definition, context);
      if (
        resolved &&
        context.state === 'running' &&
        now() - requestedAt <= ONE_SHOT_QUEUE_WINDOW_MS
      ) {
        this.emitOneShot(definition, context, resolved, options);
      }
    });
  }

  private emitOneShot(
    definition: SoundDefinition,
    context: AudioContext,
    buffer: AudioBuffer,
    options: PlayOptions,
  ): void {
    const bus = this.sfxBus;
    if (!bus) {
      return;
    }
    const current = now();
    const last = this.lastPlayedAt.get(definition.id);
    if (last !== undefined && current - last < MIN_RETRIGGER_MS) {
      return;
    }
    this.lastPlayedAt.set(definition.id, current);

    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = clampRate(options.rate ?? 1);
    const gain = context.createGain();
    gain.gain.value = clampVolume(definition.volume ?? 1) * clampVolume(options.volume ?? 1);
    source.connect(gain);
    gain.connect(bus);
    source.onended = () => {
      gain.disconnect();
    };
    source.start();
  }

  private beginLoop(
    definition: SoundDefinition,
    context: AudioContext,
    buffer: AudioBuffer,
    options: LoopOptions,
  ): void {
    const bus = this.musicBus;
    if (!bus) {
      return;
    }
    const volume = clampVolume(definition.volume ?? 1) * clampVolume(options.volume ?? 1);
    const rate = clampRate(options.rate ?? 1);

    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.playbackRate.value = rate;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, context.currentTime);
    gain.gain.linearRampToValueAtTime(volume, context.currentTime + 0.35);
    source.connect(gain);
    gain.connect(bus);
    source.start();

    this.loops.set(definition.id, { source, gain, volume, rate });
  }

  private warnOnce(message: string): void {
    if (this.warned.has(message)) {
      return;
    }
    this.warned.add(message);
    console.warn(`[audio] ${message}`);
  }
}

export const sound = new SoundEngine();

