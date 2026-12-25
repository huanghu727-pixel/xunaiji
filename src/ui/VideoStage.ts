import {
  resolvePublicAssetUrl,
  type StoryCue,
} from '../config/story';
import { button, el } from './dom';

export type VideoStageKind = 'intro' | 'outro';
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

  public constructor(
    private readonly kind: VideoStageKind,
    private readonly cue: StoryCue,
    private readonly onFinished: (reason: VideoFinishedReason) => void,
  ) {
    this.element = el('section', 'screen video-screen');
    this.element.dataset.screen = kind;
    this.element.setAttribute('aria-label', `${cue.label}：${cue.title}`);

    const topbar = el('header', 'video-topbar');
    const label = el('span', 'video-label', cue.label);
    const skip = button(cue.skipLabel, 'button button--ghost video-skip', () => {
      this.finish('skipped');
    });
    topbar.append(label, skip);

    const frame = el('div', 'video-frame');
    this.video = document.createElement('video');
    this.video.className = 'story-video';
    this.video.preload = 'auto';
    this.video.playsInline = true;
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
      el('span', 'video-loader-text', `正在载入${cue.label}…`),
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
    frame.append(this.video, this.cover, this.loaderCaption());

    const caption = el('footer', 'video-caption');
    caption.append(
      el('span', 'video-caption-kicker', cue.label),
      el('strong', 'video-caption-title', cue.title),
    );

    this.element.append(topbar, frame, caption);
  }

  public start(): void {
    if (this.started || this.destroyed) {
      return;
    }
    this.started = true;
    void this.attemptPlay();
  }

  public destroy(): void {
    if (this.destroyed) {
      return;
    }
    this.destroyed = true;
    this.video.pause();
    this.video.removeAttribute('src');
    for (const source of Array.from(this.video.querySelectorAll('source'))) {
      source.remove();
    }
    this.video.load();
    this.element.remove();
  }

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

  private loaderCaption(): HTMLElement {
    const caption = el('div', 'video-frame-note');
    caption.textContent = this.kind === 'intro' ? '故事，即将开始' : '旅途，即将落幕';
    return caption;
  }
}
