import { button, el } from './dom';

export interface AudioToggle {
  readonly element: HTMLButtonElement;
  setMuted(muted: boolean): void;
}

export interface AudioToggleOptions {
  readonly muted: boolean;
  readonly onToggle: () => void;
}

/** 右下角的声音开关。文字直接说明当前状态，不依赖图标或颜色。 */
export function createAudioToggle(
  container: HTMLElement,
  options: AudioToggleOptions,
): AudioToggle {
  const control = button('', 'button button--ghost audio-toggle', options.onToggle);
  control.title = '切换声音（快捷键 M）';
  control.dataset.muted = String(options.muted);
  control.textContent = options.muted ? '声音：关' : '声音：开';
  container.replaceChildren(control);

  return {
    element: control,
    setMuted(muted: boolean): void {
      control.dataset.muted = String(muted);
      control.textContent = muted ? '声音：关' : '声音：开';
    },
  };
}

/** 创建开关所在的固定容器；容器本身不拦截点击。 */
export function createAudioRoot(): HTMLElement {
  return el('div', 'audio-root');
}