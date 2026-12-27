import {
  resolvePublicAssetUrl,
  type StoryCue,
  type StoryCueKey,
} from '../config/story';
import { button, el } from './dom';

export type VideoStageKind = StoryCueKey;
export type VideoFinishedReason = 'ended' | 'skipped' | 'unavailable';

export class VideoStage {
  public readonly element: HTMLElement;

  private readonly video: HTMLVideoElement;
  private readonly cover: HTMLElement;
  private readonly loader: HTMLElement;
  private readonly message: HTMLElement;
  private readonly messageTitle: HTMLElement;
  private readonly messageText: HTMLElement;
  private readonly messageAction: HTMLButtonElement;
  private started = false;
  private settled = false;
  private destroyed = false;
  private action: 'play' | 'continue' = 'play';
  private readonly mutedByDefault: boolean;
  private mutedByUser = false;

  public constructor(
    kind: VideoStageKind,
    private readonly cue: StoryCue,
    private readonly onFinished: (reason: VideoFinishedReason) => void,
  ) {
    this.element = el('section', 'screen video-screen');
    this.element.dataset.screen = kind;
    this.element.setAttribute('aria-label', `${cue.label}：${cue.title}`);

    const topbar = el('header', 'video-topbar video-topbar--skip-only');
    const skip = button(cue.skipLabel, 'button button--ghost video-skip', () => {
      this.finish('skipped');
    });
    skip.title = '点击跳过，也可以按任意键跳过';
    topbar.append(skip);

    const frame = el('div', 'video-frame');
    this.video = document.createElement('video');
    this.video.className = 'story-video';
    this.video.preload = 'auto';
    this.video.playsInline = true;
    this.mutedByDefault = kind === 'intro';
    this.video.muted = this.mutedByDefault;
    this.video.defaultMuted = this.video.muted;
    this.video.setAttribute('aria-label', `${cue.label}动画：${cue.title}`);
    this.video.addEventListener('playing', this.handlePlaying);
    this.video.addEventListener('ended', this.handleEnded);
    this.video.addEventListener('error', this.handleError);

    cue.sources.forEach((source, index) => {
      const sourceElement = document.createElement('source');
      sourceElement.src = resolvePublicAssetUrl(source.src);
      sourceElement.type = source.type;
      if (index === cue.sources.length - 1) {
        sourceElement.addEventListener('error', this.handleError);
      }
      this.video.append(sourceElement);
    });

    this.cover = el('div', 'video-cover');
    this.loader = el('div', 'video-loader');
    this.loader.append(
      el('span', 'video-loader-dot'),
      el('span', 'video-loader-dot'),
      el('span', 'video-loader-dot'),
    );

    this.message = el('div', 'video-message');
    this.message.hidden = true;
    this.messageTitle = el('h2', 'video-message-title');
    this.messageText = el('p', 'video-message-text');
    this.messageAction = button('', 'button button--primary', () => {
      if (this.action === 'continue') {
        this.finish('unavailable');
      } else {
        void this.attemptPlay();
      }
    });
    this.message.append(this.messageTitle, this.messageText, this.messageAction);
    this.cover.append(this.loader, this.message);
    frame.append(this.video, this.cover);
    this.element.append(topbar, frame);
  }

  /** 跟随全局声音开关；启动片头本身没有音轨，始终静音。 */
  public setMuted(muted: boolean): void {
    this.mutedByUser = muted;
    this.video.muted = this.mutedByDefault || this.mutedByUser;
  }

  public start(): void {
    if (this.started || this.destroyed) {
      return;
    }
    this.started = true;
    window.addEventListener('keydown', this.handleSkipKey);
    void this.attemptPlay();
  }

  public destroy(): void {
    if (this.destroyed) {
      return;
    }
    this.destroyed = true;
    window.removeEventListener('keydown', this.handleSkipKey);
    this.video.pause();
    this.video.removeAttribute('src');
    for (const source of Array.from(this.video.querySelectorAll('source'))) {
      source.remove();
    }
    this.video.load();
    this.element.remove();
  }

  private readonly handleSkipKey = (event: KeyboardEvent): void => {
    if (this.settled || this.destroyed) {
      return;
    }
    event.preventDefault();
    this.finish('skipped');
  };
  private readonly handlePlaying = (): void => {
    if (this.settled || this.destroyed) {
      return;
    }
    this.cover.hidden = true;
    this.video.classList.add('is-playing');
  };

  private readonly handleEnded = (): void => {
    this.finish('ended');
  };

  private readonly handleError = (): void => {
    this.showUnavailable();
  };

  private async attemptPlay(): Promise<void> {
    if (this.settled || this.destroyed) {
      return;
    }

    this.showLoading();
    try {
      await this.video.play();
      this.handlePlaying();
    } catch (error: unknown) {
      if (this.settled || this.destroyed) {
        return;
      }
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        // Outro playback follows gameplay rather than a click, so browsers may
        // require one explicit gesture before allowing audio.
        this.showMessage(
          'play',
          '点击播放动画',
          '浏览器需要一次点击才能播放带声音的动画。',
          '播放动画',
        );
        return;
      }
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      this.showUnavailable();
    }
  }

  private showLoading(): void {
    if (this.cover.hidden) {
      return;
    }
    this.loader.hidden = false;
    this.message.hidden = true;
    this.video.classList.remove('is-unavailable');
  }

  private showMessage(
    action: 'play' | 'continue',
    title: string,
    text: string,
    buttonLabel: string,
  ): void {
    if (this.settled || this.destroyed) {
      return;
    }
    this.action = action;
    this.cover.hidden = false;
    this.loader.hidden = true;
    this.message.hidden = false;
    this.messageTitle.textContent = title;
    this.messageText.textContent = text;
    this.messageAction.textContent = buttonLabel;
    this.video.classList.remove('is-playing');
  }

  private showUnavailable(): void {
    if (this.settled || this.destroyed) {
      return;
    }
    this.video.pause();
    this.video.classList.remove('is-playing');
    this.video.classList.add('is-unavailable');
    this.showMessage(
      'continue',
      this.cue.fallbackTitle,
      this.cue.fallbackText,
      this.cue.continueLabel,
    );
  }

  private finish(reason: VideoFinishedReason): void {
    if (this.settled || this.destroyed) {
      return;
    }
    this.settled = true;
    this.video.pause();
    this.onFinished(reason);
  }


}
