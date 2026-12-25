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
import type { ProgressStore } from '../services/ProgressStore';
import { el } from '../ui/dom';
import { renderHud } from '../ui/Hud';
import {
  VideoStage,
  type VideoFinishedReason,
  type VideoStageKind,
} from '../ui/VideoStage';
import {
  renderEndingScreen,
  renderLevelFailureScreen,
  renderTitleScreen,
} from '../ui/views';

type ScreenState = 'title' | 'intro' | 'level' | 'outro' | 'ending';

interface ActiveLevel {
  readonly index: number;
  readonly definition: LevelDefinition;
  readonly session: number;
  readonly startedAt: number;
  readonly sceneKey: string;
}

export class App {
  private readonly gameRoot: HTMLElement;
  private readonly hudRoot: HTMLElement;
  private readonly screenRoot: HTMLElement;
  private game: Phaser.Game | null = null;
  private videoStage: VideoStage | null = null;
  private activeLevel: ActiveLevel | null = null;
  private failedSession: number | null = null;
  private failedCanSkip = false;
  private runningSceneKey: string | null = null;
  private state: ScreenState = 'title';
  private sessionCounter = 0;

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
      this.showTitle();
    }
  }

  private showTitle(): void {
    this.leaveLevel();
    this.clearVideo();
    this.state = 'title';
    this.setGameVisible(false);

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
    this.showVideo('intro');
  }

  private continueGame(): void {
    const index = this.firstIncompleteLevelIndex();
    if (index < 0) {
      return;
    }
    this.startLevel(index);
  }

  private firstIncompleteLevelIndex(): number {
    return this.levels.findIndex((level) => !this.progress.isCompleted(level.metadata.id));
  }

  private showVideo(kind: VideoStageKind): void {
    this.leaveLevel();
    this.state = kind;
    this.setGameVisible(false);

    const stage = new VideoStage(kind, STORY[kind], (reason) => {
      this.handleVideoFinished(kind, reason);
    });
    this.videoStage = stage;
    this.screenRoot.hidden = false;
    this.screenRoot.replaceChildren(stage.element);
    stage.start();
  }

  private handleVideoFinished(kind: VideoStageKind, _reason: VideoFinishedReason): void {
    if (this.state !== kind) {
      return;
    }

    if (kind === 'intro') {
      if (this.levels.length === 0) {
        this.showTitle();
      } else {
        this.startLevel(0);
      }
    } else {
      this.showEnding();
    }
  }

  private startLevel(index: number, attemptMode: LevelAttemptMode = 'fresh'): void {
    const definition = this.levels[index];
    if (!definition) {
      throw new Error(`找不到索引为 ${index} 的关卡。`);
    }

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

    // 立刻清空活动会话，避免同一帧内的重复回调再次推进流程。
    this.activeLevel = null;
    this.failedSession = null;
    this.failedCanSkip = false;
    const elapsedMs = performance.now() - active.startedAt;
    this.progress.recordCompletion(active.definition.metadata.id, elapsedMs, 'completed');
    this.advanceAfterLevel(active);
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

  private advanceAfterLevel(active: ActiveLevel): void {
    queueMicrotask(() => {
      if (this.state !== 'level' || this.sessionCounter !== active.session) {
        return;
      }
      const nextIndex = active.index + 1;
      if (nextIndex < this.levels.length) {
        this.startLevel(nextIndex);
      } else {
        this.showVideo('outro');
      }
    });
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
    this.leaveLevel();
    this.clearVideo();
    this.state = 'ending';
    this.setGameVisible(false);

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
    this.stopRunningScene();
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