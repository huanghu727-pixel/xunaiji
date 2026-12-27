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
  renderLevelResultOverlay,
  renderTitleScreen,
} from '../ui/views';
import {
  getOrderedLevelsForPhase,
  getPhaseForLevel,
  PHASE_INTRO_VIDEO,
  WORLD_PHASES,
  WORLD_SCENE_KEY,
  type PhaseId,
} from '../world/config';
import { getBuildingStatuses, getGateStatuses } from '../world/worldState';
import { getLevelEgg } from '../world/eggs';
import type { WorldSceneData } from '../world/WorldScene';

type ScreenState = 'title' | 'world' | 'level' | 'level-result' | 'ending' | VideoStageKind;

interface ActiveLevel {
  readonly index: number;
  readonly definition: LevelDefinition;
  readonly session: number;
  readonly startedAt: number;
  readonly sceneKey: string;
  readonly phaseId: PhaseId;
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
  private resultDismiss: (() => void) | null = null;
  private retryLevelId: string | null = null;
  private readonly levelFailureCounts = new Map<string, number>();
  private currentPhaseId: PhaseId | null = null;
  private readonly playedPhaseIntros = new Set<PhaseId>();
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
      const devPhase = getPhaseForLevel(this.levels[devLevelIndex]?.metadata.id ?? '');
      this.currentPhaseId = devPhase?.id ?? null;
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
    this.levelFailureCounts.clear();
    this.playedPhaseIntros.clear();
    this.showWorldMap();
  }

  private continueGame(): void {
    this.showWorldMap();
  }

  private firstIncompleteLevelIndex(): number {
    return this.levels.findIndex((level) => !this.progress.isCompleted(level.metadata.id));
  }

  private showWorldMap(): void {
    this.clearVideoSequence();
    this.leaveLevel();
    this.clearVideo();
    this.ensureGame();
    const game = this.game;
    if (!game) {
      throw new Error('游戏实例没有成功创建。');
    }

    this.state = 'world';
    this.currentPhaseId = null;
    this.screenRoot.hidden = true;
    this.screenRoot.replaceChildren();
    this.setGameVisible(true, false);

    const buildings = getBuildingStatuses((levelId) => this.progress.getCompletionKind(levelId));
    const data: WorldSceneData = {
      mode: 'map',
      buildings,
      notice: this.progress.hasProgress() ? '选择一栋已经解锁的建筑继续旅程' : '',
      onBuildingEnter: (phaseId) => this.showCorridor(phaseId),
    };
    this.runningSceneKey = WORLD_SCENE_KEY;
    game.scene.start(WORLD_SCENE_KEY, data);
  }

  private showCorridor(
    phaseId: PhaseId,
    options: { readonly notice?: string; readonly focusLevelId?: string; readonly failed?: boolean } = {},
  ): void {
    this.clearVideoSequence();
    this.leaveLevel();
    this.clearVideo();
    this.ensureGame();
    const game = this.game;
    const phase = WORLD_PHASES.find((candidate) => candidate.id === phaseId);
    if (!game || !phase) {
      throw new Error(`无法进入建筑通道：${phaseId}`);
    }

    const orderedLevels = getOrderedLevelsForPhase(phase, this.levels);
    const statuses = getGateStatuses(phaseId, (levelId) => this.progress.getCompletionKind(levelId));
    const gateXs = orderedLevels.length === 3 ? [285, 620, 955] : [400, 820];
    const gates = orderedLevels.map((level, index) => ({
      levelId: level.metadata.id,
      title: level.metadata.title,
      x: gateXs[index] ?? 1000,
      status: statuses[index] ?? 'locked',
    }));
    let spawnX = 105;
    if (options.focusLevelId) {
      const gateIndex = gates.findIndex((gate) => gate.levelId === options.focusLevelId);
      if (gateIndex >= 0) {
        spawnX = Math.max(72, (gates[gateIndex]?.x ?? 300) - (options.failed ? 125 : 155));
      }
    }

    this.state = 'world';
    this.currentPhaseId = phaseId;
    this.screenRoot.hidden = true;
    this.screenRoot.replaceChildren();
    this.setGameVisible(true, false);

    const data: WorldSceneData = {
      mode: 'corridor',
      phase,
      gates,
      spawnX,
      ...(options.notice ? { notice: options.notice } : {}),
      onGateEnter: (levelId) => this.enterLevelFromWorld(levelId),
      onMapReturn: () => this.showWorldMap(),
    };
    this.runningSceneKey = WORLD_SCENE_KEY;
    game.scene.start(WORLD_SCENE_KEY, data);
  }

  private enterLevelFromWorld(levelId: string): void {
    const index = this.levels.findIndex((level) => level.metadata.id === levelId);
    const definition = this.levels[index];
    const phase = definition ? getPhaseForLevel(definition.metadata.id) : null;
    if (index < 0 || !definition || !phase) {
      return;
    }
    this.currentPhaseId = phase.id;

    const baseSequence = [...(LEVEL_INTRO_SEQUENCES[levelId] ?? [])];
    const phaseIntro = PHASE_INTRO_VIDEO[phase.id];
    if (phaseIntro && baseSequence[0] === phaseIntro) {
      if (this.playedPhaseIntros.has(phase.id)) {
        baseSequence.shift();
      } else {
        this.playedPhaseIntros.add(phase.id);
      }
    }

    const attemptMode: LevelAttemptMode = this.retryLevelId === levelId ? 'retry' : 'fresh';
    this.retryLevelId = null;
    if (baseSequence.length === 0) {
      this.startLevel(index, attemptMode);
      return;
    }
    this.playVideoSequence(baseSequence, () => this.startLevel(index, attemptMode));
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
    this.setGameVisible(true, true);

    const session = ++this.sessionCounter;
    const sceneKey = levelSceneKey(definition.metadata.id);
    const phaseId = this.currentPhaseId ?? getPhaseForLevel(definition.metadata.id)?.id ?? 'phase-1';
    const active: ActiveLevel = {
      index,
      definition,
      session,
      startedAt: performance.now(),
      sceneKey,
      phaseId,
    };
    this.activeLevel = active;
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

    const startData: LevelStartData = {
      runtime,
      attemptMode,
      failureCount: this.levelFailureCounts.get(definition.metadata.id) ?? 0,
    };
    game.scene.start(sceneKey, startData);
  }

  private handleLevelComplete(session: number, _result?: LevelResultInput): void {
    const active = this.activeLevel;
    if (!active || active.session !== session) {
      return;
    }

    this.retryLevelId = null;
    this.levelFailureCounts.delete(active.definition.metadata.id);
    const firstClear = !this.progress.isCompleted(active.definition.metadata.id);
    const elapsedMs = performance.now() - active.startedAt;
    this.progress.recordCompletion(active.definition.metadata.id, elapsedMs, 'completed');
    sound.play(FLOW_SOUND_SLOTS.levelComplete);
    this.showLevelResult('success',
      '通关成功',
      `${active.definition.metadata.title}已完成。`,
      firstClear ? getLevelEgg(active.definition.metadata.id).name : null,
      () => this.returnAfterLevelSuccess(active, '关卡完成'),
    );
  }

  private returnAfterLevelSuccess(active: ActiveLevel, notice: string): void {
    const isLastLevel = active.index + 1 >= this.levels.length;
    if (isLastLevel) {
      this.showVideo('eighthEnding');
      return;
    }

    const phase = WORLD_PHASES.find((candidate) => candidate.id === active.phaseId);
    const orderedLevels = phase ? getOrderedLevelsForPhase(phase, this.levels) : [];
    const phaseIndex = orderedLevels.findIndex((level) => level.metadata.id === active.definition.metadata.id);
    const nextLevel = orderedLevels[phaseIndex + 1];
    const phaseCompleted = phase
      ? getGateStatuses(phase.id, (levelId) => this.progress.getCompletionKind(levelId)).every(
          (status) => status === 'completed',
        )
      : false;

    if (phaseCompleted || !nextLevel) {
      this.showWorldMap();
      return;
    }

    this.showCorridor(active.phaseId, {
      notice: `${notice}，下一关已解锁`,
      focusLevelId: nextLevel.metadata.id,
    });
  }

  private handleLevelFailure(session: number, failure: LevelFailureInput): void {
    const active = this.activeLevel;
    if (!active || active.session !== session) {
      return;
    }

    const actions = resolveFailureActions(
      active.definition.metadata.skipAfterFailure,
      failure,
    );
    const firstClear = !this.progress.isCompleted(active.definition.metadata.id);
    sound.play(FLOW_SOUND_SLOTS.levelFail);

    if (actions.canSkip) {
      this.retryLevelId = null;
      this.levelFailureCounts.delete(active.definition.metadata.id);
      const elapsedMs = performance.now() - active.startedAt;
      this.progress.recordCompletion(active.definition.metadata.id, elapsedMs, 'skipped');
      this.showLevelResult('failure',
        '闯关失败',
        `${failure.message} 已满足跳过条件，本关按通关处理。`,
        firstClear ? getLevelEgg(active.definition.metadata.id).name : null,
        () => this.returnAfterLevelSuccess(active, '已满足跳过条件并记为通关'),
      );
      return;
    }

    this.retryLevelId = active.definition.metadata.id;
    this.levelFailureCounts.set(
      active.definition.metadata.id,
      (this.levelFailureCounts.get(active.definition.metadata.id) ?? 0) + 1,
    );
    this.showLevelResult('failure',
      '闯关失败',
      failure.message,
      null,
      () => this.showCorridor(active.phaseId, {
        notice: '挑战失败 · 可重新进入当前关卡',
        focusLevelId: active.definition.metadata.id,
        failed: true,
      }),
    );
  }

  private handleLevelSkip(session: number): void {
    const active = this.activeLevel;
    if (!active || active.session !== session) {
      return;
    }
    this.retryLevelId = null;
    this.levelFailureCounts.delete(active.definition.metadata.id);
    const firstClear = !this.progress.isCompleted(active.definition.metadata.id);
    const elapsedMs = performance.now() - active.startedAt;
    this.progress.recordCompletion(active.definition.metadata.id, elapsedMs, 'skipped');
    sound.play(FLOW_SOUND_SLOTS.levelFail);
    this.showLevelResult('failure',
      '闯关失败',
      '本关已满足跳过条件，按通关处理。',
      firstClear ? getLevelEgg(active.definition.metadata.id).name : null,
      () => this.returnAfterLevelSuccess(active, '已满足跳过条件并记为通关'),
    );
  }

  private showLevelResult(
    outcome: 'success' | 'failure',
    title: string,
    message: string,
    eggName: string | null,
    onDismiss: () => void,
  ): void {
    this.activeLevel = null;
    this.stopRunningScene();
    this.hudRoot.hidden = true;
    this.state = 'level-result';
    this.screenRoot.hidden = false;
    this.setGameVisible(true, false);
    renderLevelResultOverlay(this.screenRoot, {
      outcome,
      title,
      message,
      ...(eggName ? { eggName } : {}),
    });
    this.resultDismiss = onDismiss;
    window.addEventListener('keydown', this.handleResultKey);
  }

  private readonly handleResultKey = (event: KeyboardEvent): void => {
    if (!this.resultDismiss) {
      return;
    }
    event.preventDefault();
    const dismiss = this.resultDismiss;
    this.resultDismiss = null;
    window.removeEventListener('keydown', this.handleResultKey);
    this.screenRoot.hidden = true;
    dismiss();
  };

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
    const active = this.activeLevel;
    if (!active || active.session !== session) {
      return;
    }
    this.showCorridor(active.phaseId, {
      notice: '已退出当前关卡，可以重新进入挑战',
      focusLevelId: active.definition.metadata.id,
      failed: true,
    });
  }

  private requestLevelExit(): void {
    const active = this.activeLevel;
    if (!active) {
      return;
    }
    if (window.confirm('确定退出本关并返回建筑通道吗？本关未保存的进度会丢失。')) {
      this.showCorridor(active.phaseId, {
        notice: '已退出当前关卡，可以重新进入挑战',
        focusLevelId: active.definition.metadata.id,
        failed: true,
      });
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
    if (this.resultDismiss) {
      window.removeEventListener('keydown', this.handleResultKey);
      this.resultDismiss = null;
    }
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

  private setGameVisible(visible: boolean, showHud = visible): void {
    this.gameRoot.classList.toggle('is-visible', visible);
    this.gameRoot.setAttribute('aria-hidden', String(!visible));
    this.hudRoot.hidden = !showHud;
  }
}
