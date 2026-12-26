import type Phaser from 'phaser';
import { GAME_SETTINGS } from '../config/game';
import { STORY } from '../config/story';
import type {
  LevelAttemptMode,
  LevelDefinition,
  LevelFailureInput,
  LevelResultInput,
  LevelRuntime,
  LevelStartData,
} from '../game/contracts';
import { levelSceneKey } from '../game/contracts';
import { createGame } from '../game/createGame';
import { resolveFailureActions } from '../game/failurePolicy';
import { loadMutedPreference, saveMutedPreference } from '../shared/audio/audioPreferences';
import { FLOW_SOUND_SLOTS, registerFlowSounds } from '../shared/audio/flowSounds';
import { sound } from '../shared/audio/soundEngine';
import type { ProgressStore, StorageLike } from '../services/ProgressStore';
import { createAudioRoot, createAudioToggle, type AudioToggle } from '../ui/AudioToggle';
import { el } from '../ui/dom';
import { renderHud } from '../ui/Hud';
import {
  VideoStage,
  type VideoFinishedReason,
  type VideoStageKind,
} from '../ui/VideoStage';
import {
  renderEndingScreen,
  renderLevelCompleteScreen,
  renderLevelFailureScreen,
  renderTitleScreen,
} from '../ui/views';

type ScreenState = 'title' | 'level' | 'level-complete' | 'ending' | VideoStageKind;

interface ActiveLevel {
  readonly index: number;
  readonly definition: LevelDefinition;
  readonly session: number;
  readonly startedAt: number;
  readonly sceneKey: string;
}

const LEVEL_INTRO_SEQUENCES: Readonly<Record<string, readonly VideoStageKind[]>> = {
  'level-01-jump': ['levelOneIntro'],
  'level-02-storytelling': ['levelTwoIntro'],
  'level-03-sleep': ['levelThreeIntro'],
  'level-04-performance': ['phaseTwoIntro', 'levelFourIntro'],
  'level-05-wealth': ['levelFiveIntro'],
  'level-06-racing': ['phaseThreeIntro', 'levelSixIntro'],
  'level-07-haunted-house': ['levelSevenIntro'],
  'level-08-fitness': ['levelEightIntro'],
};

export class App {
  private readonly gameRoot: HTMLElement;
  private readonly hudRoot: HTMLElement;
  private readonly screenRoot: HTMLElement;
  private game: Phaser.Game | null = null;
  private videoStage: VideoStage | null = null;
  private activeLevel: ActiveLevel | null = null;
  private failedSession: number | null = null;
  private failedCanSkip = false;
  private completedSession: number | null = null;
  private runningSceneKey: string | null = null;
  private pendingVideoSequence: VideoStageKind[] = [];
  private afterVideoSequence: (() => void) | null = null;
  private state: ScreenState = 'title';
  private sessionCounter = 0;
  private audioStorage: StorageLike | null = null;
  private audioToggle: AudioToggle | null = null;

  public constructor(
    root: HTMLElement,
    private readonly levels: readonly LevelDefinition[],
    private readonly progress: ProgressStore,
  ) {
    const frame = el('main', 'game-frame');
    frame.setAttribute('aria-label', `${GAME_SETTINGS.name} 游戏窗口`);

    this.gameRoot = el('div', 'game-root');
    this.gameRoot.id = 'game-root';
    this.hudRoot = el('div', 'hud-root');
    this.hudRoot.id = 'hud-root';
    this.hudRoot.hidden = true;
    this.screenRoot = el('div', 'screen-root');
    this.screenRoot.id = 'screen-root';
    frame.append(this.gameRoot, this.hudRoot, this.screenRoot);

    root.replaceChildren(frame);
    this.setupAudio(frame);

    const devLevelId = import.meta.env.DEV
      ? new URLSearchParams(window.location.search).get('level')
      : null;
    const devLevelIndex = devLevelId
      ? this.levels.findIndex((level) => level.metadata.id === devLevelId)
      : -1;
    if (devLevelIndex >= 0) {
      // 开发模式直达指定关卡，便于单独调试；生产构建不会读取这个参数。
      this.startLevel(devLevelIndex);
    } else {
      // 游戏打开后的第一屏是片头 CG，播放或跳过后才显示标题页。
      this.showVideo('intro');
    }
  }

  private setupAudio(frame: HTMLElement): void {
    registerFlowSounds();
    try {
      this.audioStorage = window.localStorage;
    } catch {
      // Some privacy settings disable localStorage entirely.
    }
    sound.setMuted(loadMutedPreference(this.audioStorage));
    sound.installUnlockListeners();

    const audioRoot = createAudioRoot();
    frame.append(audioRoot);
    this.audioToggle = createAudioToggle(audioRoot, {
      muted: sound.isMuted(),
      onToggle: () => this.toggleMuted(),
    });

    // 所有流程按钮共用一次点击音，按钮本身不需要知道声音系统。
    frame.addEventListener('click', (event) => {
      const target = event.target;
      if (target instanceof Element && target.closest('button')) {
        sound.play(FLOW_SOUND_SLOTS.uiClick);
      }
    });
    window.addEventListener('keydown', (event) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      if (event.key === 'm' || event.key === 'M') {
        this.toggleMuted();
      }
    });
  }

  private toggleMuted(): void {
    const muted = !sound.isMuted();
    sound.setMuted(muted);
    saveMutedPreference(this.audioStorage, muted);
    this.videoStage?.setMuted(muted);
    this.audioToggle?.setMuted(muted);
  }

  private showTitle(): void {
    this.clearVideoSequence();
    this.leaveLevel();
    this.clearVideo();
    this.state = 'title';
    this.setGameVisible(false);
    sound.play(FLOW_SOUND_SLOTS.titleAppear);

    const hasLevels = this.levels.length > 0;
    const completedCurrentLevels = this.levels.filter((level) =>
      this.progress.isCompleted(level.metadata.id),
    ).length;
    const nextIncomplete = this.firstIncompleteLevelIndex();
    const continueLabel =
      hasLevels && completedCurrentLevels > 0 && nextIncomplete >= 0
        ? `继续游戏 · 第 ${nextIncomplete + 1} 关`
        : null;

    this.screenRoot.hidden = false;
    renderTitleScreen(this.screenRoot, {
      canStart: hasLevels,
      continueLabel,
      onStart: () => this.requestFreshStart(),
      onContinue: () => this.continueGame(),
    });
  }

  private requestFreshStart(): void {
    if (this.levels.length === 0) {
      return;
    }
    if (
      this.progress.hasProgress() &&
      !window.confirm('开始新游戏会清空已有的通关记录，确定继续吗？')
    ) {
      return;
    }
    this.startFresh();
  }

  private startFresh(): void {
    if (this.levels.length === 0) {
      this.showTitle();
      return;
    }
    this.progress.reset();
    this.enterLevelWithTransition(0);
  }

  private continueGame(): void {
    const index = this.firstIncompleteLevelIndex();
    if (index < 0) {
      return;
    }
    this.enterLevelWithTransition(index);
  }

  private firstIncompleteLevelIndex(): number {
    return this.levels.findIndex((level) => !this.progress.isCompleted(level.metadata.id));
  }

  private showVideo(kind: VideoStageKind): void {
    this.clearVideo();
    this.leaveLevel();
    this.state = kind;
    this.setGameVisible(false);

    const stage = new VideoStage(kind, STORY[kind], (reason) => {
      this.handleVideoFinished(kind, reason);
    });
    this.videoStage = stage;
    stage.setMuted(sound.isMuted());
    this.screenRoot.hidden = false;
    this.screenRoot.replaceChildren(stage.element);
    stage.start();
  }

  private handleVideoFinished(kind: VideoStageKind, _reason: VideoFinishedReason): void {
    if (this.state !== kind) {
      return;
    }

    if (kind === 'intro') {
      this.showTitle();
    } else if (kind === 'eighthEnding') {
      this.showVideo('outro');
    } else if (kind === 'outro') {
      this.showEnding();
    } else {
      this.playNextVideo();
    }
  }

  private startLevel(index: number, attemptMode: LevelAttemptMode = 'fresh'): void {
    const definition = this.levels[index];
    if (!definition) {
      throw new Error(`找不到索引为 ${index} 的关卡。`);
    }

    this.clearVideoSequence();
    this.leaveLevel();
    this.clearVideo();
    this.ensureGame();

    const game = this.game;
    if (!game) {
      throw new Error('游戏实例没有成功创建。');
    }

    this.state = 'level';
    this.screenRoot.hidden = true;
    this.screenRoot.replaceChildren();
    this.setGameVisible(true);

    const session = ++this.sessionCounter;
    const sceneKey = levelSceneKey(definition.metadata.id);
    const active: ActiveLevel = {
      index,
      definition,
      session,
      startedAt: performance.now(),
      sceneKey,
    };
    this.activeLevel = active;
    this.failedSession = null;
    this.failedCanSkip = false;
    this.completedSession = null;
    this.runningSceneKey = sceneKey;

    const runtime: LevelRuntime = {
      levelId: definition.metadata.id,
      complete: (result?: LevelResultInput) => {
        this.handleLevelComplete(session, result);
      },
      fail: (failure: LevelFailureInput) => {
        this.handleLevelFailure(session, failure);
      },
      skip: () => {
        this.handleLevelSkip(session);
      },
      exit: () => {
        this.handleLevelExit(session);
      },
    };

    renderHud(this.hudRoot, {
      currentIndex: index,
      totalLevels: this.levels.length,
      title: definition.metadata.title,
      onRestart: () => {
        if (this.activeLevel?.session === session) {
          this.startLevel(index);
        }
      },
      onExit: () => {
        if (this.activeLevel?.session === session) {
          this.requestLevelExit();
        }
      },
    });

    const startData: LevelStartData = { runtime, attemptMode };
    game.scene.start(sceneKey, startData);
  }

  private handleLevelComplete(session: number, _result?: LevelResultInput): void {
    const active = this.activeLevel;
    if (!active || active.session !== session) {
      return;
    }

    this.activeLevel = null;
    this.failedSession = null;
    this.failedCanSkip = false;
    const elapsedMs = performance.now() - active.startedAt;
    this.progress.recordCompletion(active.definition.metadata.id, elapsedMs, 'completed');

    // 第八关通关后不再等待玩家点击，直接进入第八关专属结局。
    const isLastLevel = active.index + 1 >= this.levels.length;
    if (isLastLevel) {
      this.completedSession = null;
      this.showVideo('eighthEnding');
      return;
    }

    // 前七关继续使用公共完成页，由玩家明确点击后进入下一关。
    this.completedSession = session;
    this.state = 'level-complete';
    this.stopRunningScene();
    this.setGameVisible(false);
    sound.play(FLOW_SOUND_SLOTS.levelComplete);
    this.screenRoot.hidden = false;

    renderLevelCompleteScreen(this.screenRoot, {
      levelNumber: active.index + 1,
      totalLevels: this.levels.length,
      levelTitle: active.definition.metadata.title,
      elapsedTimeMs: elapsedMs,
      bestTimeMs:
        this.progress.getBestTimeMs(active.definition.metadata.id) ?? elapsedMs,
      nextLabel: '下一关',
      onNext: () => this.continueAfterLevelComplete(active),
    });
  }

  private handleLevelFailure(session: number, failure: LevelFailureInput): void {
    const active = this.activeLevel;
    if (!active || active.session !== session || this.failedSession !== null) {
      return;
    }

    const actions = resolveFailureActions(
      active.definition.metadata.skipAfterFailure,
      failure,
    );
    this.failedSession = session;
    this.failedCanSkip = actions.canSkip;
    this.stopRunningScene();
    this.hudRoot.hidden = true;
    this.screenRoot.hidden = false;
    sound.play(FLOW_SOUND_SLOTS.levelFail);
    renderLevelFailureScreen(this.screenRoot, {
      title: failure.title ?? '闯关失败',
      message: failure.message,
      canSkip: actions.canSkip,
      canRetry: actions.canRetry,
      onRetry: () => this.handleLevelRetry(session),
      onSkip: () => this.handleLevelSkip(session),
    });
  }

  private handleLevelRetry(session: number): void {
    const active = this.activeLevel;
    if (!active || active.session !== session || this.failedSession !== session) {
      return;
    }
    this.startLevel(active.index, 'retry');
  }

  private handleLevelSkip(session: number): void {
    const active = this.activeLevel;
    if (
      !active ||
      active.session !== session ||
      this.failedSession !== session ||
      !this.failedCanSkip
    ) {
      return;
    }

    this.activeLevel = null;
    this.failedSession = null;
    this.failedCanSkip = false;
    const elapsedMs = performance.now() - active.startedAt;
    this.progress.recordCompletion(active.definition.metadata.id, elapsedMs, 'skipped');
    this.advanceAfterLevel(active);
  }

  private continueAfterLevelComplete(active: ActiveLevel): void {
    if (this.state !== 'level-complete' || this.completedSession !== active.session) {
      return;
    }
    this.completedSession = null;
    const nextIndex = active.index + 1;
    if (nextIndex < this.levels.length) {
      this.enterLevelWithTransition(nextIndex);
    } else {
      this.showVideo('eighthEnding');
    }
  }

  private advanceAfterLevel(active: ActiveLevel): void {
    queueMicrotask(() => {
      if (this.state !== 'level' || this.sessionCounter !== active.session) {
        return;
      }
      const nextIndex = active.index + 1;
      if (nextIndex < this.levels.length) {
        this.enterLevelWithTransition(nextIndex);
      } else {
        this.showVideo('eighthEnding');
      }
    });
  }

  private enterLevelWithTransition(index: number): void {
    const definition = this.levels[index];
    const sequence = definition
      ? LEVEL_INTRO_SEQUENCES[definition.metadata.id] ?? []
      : [];
    if (sequence.length === 0) {
      this.startLevel(index);
      return;
    }
    this.playVideoSequence(sequence, () => {
      this.startLevel(index);
    });
  }

  private playVideoSequence(
    sequence: readonly VideoStageKind[],
    onComplete: () => void,
  ): void {
    this.pendingVideoSequence = [...sequence];
    this.afterVideoSequence = onComplete;
    this.playNextVideo();
  }

  private playNextVideo(): void {
    const kind = this.pendingVideoSequence.shift();
    if (kind) {
      this.showVideo(kind);
      return;
    }
    const onComplete = this.afterVideoSequence;
    this.afterVideoSequence = null;
    onComplete?.();
  }

  private clearVideoSequence(): void {
    this.pendingVideoSequence = [];
    this.afterVideoSequence = null;
  }

  private handleLevelExit(session: number): void {
    if (this.activeLevel?.session !== session) {
      return;
    }
    this.showTitle();
  }

  private requestLevelExit(): void {
    if (
      window.confirm('确定退出本关并返回标题画面吗？本关尚未保留的进度会丢失。')
    ) {
      this.showTitle();
    }
  }

  private showEnding(): void {
    this.clearVideoSequence();
    this.leaveLevel();
    this.clearVideo();
    this.state = 'ending';
    this.setGameVisible(false);
    sound.play(FLOW_SOUND_SLOTS.ending);

    const totalBestTimeMs = this.levels.reduce(
      (sum, level) => sum + (this.progress.getBestTimeMs(level.metadata.id) ?? 0),
      0,
    );

    this.screenRoot.hidden = false;
    renderEndingScreen(this.screenRoot, {
      levelCount: this.levels.length,
      totalBestTimeMs,
      onReplay: () => this.startFresh(),
      onHome: () => this.showTitle(),
    });
  }

  private ensureGame(): void {
    if (!this.game) {
      this.game = createGame(this.levels);
    }
  }

  private leaveLevel(): void {
    this.activeLevel = null;
    this.failedSession = null;
    this.failedCanSkip = false;
    this.completedSession = null;
    this.stopRunningScene();
    // 关卡的音乐与环境循环统一在这里收尾，避免残留到视频或标题页。
    sound.stopLoops();
  }

  private stopRunningScene(): void {
    if (!this.game || !this.runningSceneKey) {
      return;
    }

    const key = this.runningSceneKey;
    this.runningSceneKey = null;
    if (this.game.scene.isActive(key) || this.game.scene.isPaused(key)) {
      this.game.scene.stop(key);
    }
  }

  private clearVideo(): void {
    this.videoStage?.destroy();
    this.videoStage = null;
  }

  private setGameVisible(visible: boolean): void {
    this.gameRoot.classList.toggle('is-visible', visible);
    this.gameRoot.setAttribute('aria-hidden', String(!visible));
    this.hudRoot.hidden = !visible;
  }
}
