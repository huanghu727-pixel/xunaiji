/**
 * 声音槽位的公共类型。
 *
 * 每个可听元素都对应一个稳定的 SoundDefinition：
 * - 占位阶段由 render 纯函数合成；
 * - 正式音频接入后补上 fileUrl，引擎优先播放文件，失败时仍回退到占位。
 */

export type SoundKind = 'sfx' | 'music' | 'ambience';

export interface SoundDefinition {
  /** 全局稳定 ID，例如 `level-01-jump:sfx-jump` 或 `flow:level-complete`。 */
  readonly id: string;
  /** sfx 为单次音效；music / ambience 由引擎循环播放。 */
  readonly kind: SoundKind;
  /** 占位合成：输入采样率，输出单声道 PCM。必须是纯函数。 */
  readonly render: (sampleRate: number) => Float32Array;
  /** 正式音频文件地址；存在时优先于占位合成。 */
  readonly fileUrl?: string;
  /** 建议音量 0–1，默认 1。 */
  readonly volume?: number;
}

/** 让槽位定义在类型层面保持一致，并保留字面量 ID 的推断。 */
export function defineSound<const T extends SoundDefinition>(definition: T): T {
  return definition;
}
