export interface CountdownTick {
  /** 已经提示过的整秒数；尚未进入倒计时阶段时为 null。 */
  readonly second: number | null;
  readonly play: boolean;
}

/**
 * 最后三秒的倒计时提示音。
 *
 * 传入剩余毫秒数与上一次提示过的秒数，返回本次是否需要播放。
 * 纯函数，不接触时间与音频，便于单测和逐帧调用。
 */
export function getCountdownTick(
  remainingMs: number,
  lastSecond: number | null,
): CountdownTick {
  const second = Math.ceil(Math.max(0, remainingMs) / 1_000);
  if (second > 3) {
    return { second: null, play: false };
  }
  if (second < 1 || second === lastSecond) {
    return { second: lastSecond, play: false };
  }
  return { second, play: true };
}
