import type { LevelDefinition, LevelMetadata } from '../../game/contracts';
import { LevelGuide } from '../../game/LevelGuide';
import { LevelScene } from '../../game/LevelScene';
import { getCountdownTick } from '../../shared/audio/countdown';
import { FLOW_SOUND_SLOTS } from '../../shared/audio/flowSounds';
import { sound } from '../../shared/audio/soundEngine';
import {
  ASSET_KEYS,
  EYE_STATE_FRAME_COUNT,
  prepareLevelAssets,
} from './assets/assetCatalog';
import { LEVEL_SOUNDS, SOUND_SLOTS } from './assets/soundSlots';
import { LEVEL_THREE_CONFIG } from './config';
import {
  canSkipSleepAttempt,
  getDarkCircleAlpha,
  getEyeFrameIndex,
  getSleepClosureRate,
  getSleepStage,
} from './mechanics';

export const metadata: LevelMetadata = {
  id: 'level-03-sleep',
  title: '戒掉久睡',
  order: 3,
  summary: '躺在床上无法入睡，只能不断撑开越来越沉的眼皮。',
  skipAfterFailure: true,
};

const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  fontSize: '20px',
  color: '#fff0c7',
  stroke: '#1a1014',
  strokeThickness: 3,
};

class SleepLevelScene extends LevelScene {
  private eyeSprite!: Phaser.GameObjects.Sprite;
  private darkCircle!: Phaser.GameObjects.Image;
  private statusText!: Phaser.GameObjects.Text;
  private stageText!: Phaser.GameObjects.Text;
  private guide!: LevelGuide;
  private closure = 0;
  private elapsedMs = 0;
  private lastClickAt = Number.NEGATIVE_INFINITY;
  private finished = false;
  private lastStage = 0;
  private lastCountdownSecond: number | null = null;

  public constructor() {
    super(metadata.id);
  }

  protected preloadLevel(): void {
    prepareLevelAssets(this);
    sound.register(LEVEL_SOUNDS);
  }

  protected buildLevel(): void {
    this.closure = 0;
    this.elapsedMs = 0;
    this.lastClickAt = Number.NEGATIVE_INFINITY;
    this.finished = false;
    this.lastStage = 0;
    this.lastCountdownSecond = null;

    const config = LEVEL_THREE_CONFIG;
    const eye = config.eye;
    this.cameras.main.setBackgroundColor('#151221');
    this.add
      .image(0, 0, ASSET_KEYS.background)
      .setOrigin(0)
      .setDisplaySize(1280, 720)
      .setDepth(-30);
    this.add
      .image(config.bed.x, config.bed.y, ASSET_KEYS.bedBase)
      .setOrigin(0.5, 1)
      .setDisplaySize(config.bed.displayWidth, config.bed.displayHeight)
      .setDepth(-10);
    this.add
      .image(config.blanket.x, config.blanket.y, ASSET_KEYS.blanket)
      .setOrigin(0.5, 1)
      .setDisplaySize(config.blanket.displayWidth, config.blanket.displayHeight)
      .setDepth(2);
    this.add
      .image(config.head.x, config.head.y, ASSET_KEYS.playerHead)
      .setDisplaySize(config.head.displayWidth, config.head.displayHeight)
      .setDepth(1);

    this.darkCircle = this.add
      .image(eye.centerX, eye.centerY + 8, ASSET_KEYS.darkCircle)
      .setDisplaySize(160, 100)
      .setAlpha(0)
      .setDepth(3);
    this.eyeSprite = this.add
      .sprite(eye.centerX, eye.centerY, ASSET_KEYS.eyeStates, 0)
      .setDisplaySize(126, 78)
      .setDepth(4);

    this.guide = new LevelGuide(this);
    this.statusText = this.add
      .text(config.ui.statusX, config.ui.statusY, '', {
        ...TEXT_STYLE,
        fontSize: '22px',
      })
      .setDepth(100)
      .setScrollFactor(0);
    this.stageText = this.add
      .text(config.ui.stageX, config.ui.stageY, '', {
        ...TEXT_STYLE,
        fontSize: '19px',
        color: '#f4bf4f',
      })
      .setDepth(100)
      .setScrollFactor(0);

    this.input.on('pointerdown', this.handlePointerDown, this);
    sound.startLoop(SOUND_SLOTS.bgm);
    sound.startLoop(SOUND_SLOTS.heartbeat, { volume: 0 });
    this.updateVisuals();
  }

  public update(_time: number, delta: number): void {
    if (this.finished) {
      return;
    }

    const config = LEVEL_THREE_CONFIG;
    this.elapsedMs += delta;
    const rate = getSleepClosureRate(this.elapsedMs, config.closure);
    this.closure = Math.min(1, this.closure + (rate * delta) / 1_000);

    // 到达 15 秒目标后强制完成最终闭眼，避免玩家无限点击把计时拖过目标。
    if (this.elapsedMs >= config.targetHoldMs) {
      this.closure = 1;
    }
    this.updateVisuals();

    // 眼皮越沉，心跳越响越快；最后三秒加入倒计时提示。
    const drowsiness = Phaser.Math.Clamp((this.closure - 0.4) / 0.6, 0, 1);
    sound.setLoop(SOUND_SLOTS.heartbeat, {
      volume: drowsiness,
      rate: 0.85 + this.closure * 0.6,
    });
    const tick = getCountdownTick(
      config.targetHoldMs - this.elapsedMs,
      this.lastCountdownSecond,
    );
    this.lastCountdownSecond = tick.second;
    if (tick.play) {
      sound.play(FLOW_SOUND_SLOTS.countdownTick);
    }

    if (this.closure >= 1) {
      this.finishAttempt();
    }
  }

  protected teardownLevel(): void {
    this.input.off('pointerdown', this.handlePointerDown, this);
    sound.stopLoop(SOUND_SLOTS.bgm);
    sound.stopLoop(SOUND_SLOTS.heartbeat);
  }

  private readonly handlePointerDown = (_pointer: Phaser.Input.Pointer): void => {
    if (this.finished) {
      return;
    }
    const config = LEVEL_THREE_CONFIG.closure;
    if (this.time.now - this.lastClickAt < config.clickCooldownMs) {
      return;
    }
    this.lastClickAt = this.time.now;
    this.closure = Math.max(0, this.closure - config.clickRelief);
    // 眼皮越沉，撑开时的声音越低沉。
    sound.play(SOUND_SLOTS.eyePop, { rate: 1.3 - this.closure * 0.5 });
    this.showClickBurst();
    this.updateVisuals();
  };

  private showClickBurst(): void {
    const burst = this.add
      .image(LEVEL_THREE_CONFIG.eye.centerX, LEVEL_THREE_CONFIG.eye.centerY, ASSET_KEYS.clickBurst)
      .setDisplaySize(180, 180)
      .setDepth(20)
      .setAlpha(0.9);
    this.tweens.add({
      targets: burst,
      alpha: 0,
      scaleX: 1.35,
      scaleY: 1.35,
      duration: 260,
      onComplete: () => burst.destroy(),
    });
  }

  private updateVisuals(): void {
    const config = LEVEL_THREE_CONFIG;
    const stage = getSleepStage(this.elapsedMs, config.closure);
    if (stage > this.lastStage) {
      this.lastStage = stage;
      sound.play(SOUND_SLOTS.yawn);
    }
    this.eyeSprite.setFrame(getEyeFrameIndex(this.closure, EYE_STATE_FRAME_COUNT));
    this.darkCircle.setAlpha(getDarkCircleAlpha(stage, config.closure.maxStage));
    this.darkCircle.setScale(1 + stage * 0.018);
    this.statusText.setText(
      `睁眼时间  ${(this.elapsedMs / 1_000).toFixed(1)} / ${(config.targetHoldMs / 1_000).toFixed(0)} 秒`,
    );
    this.stageText.setText(
      `黑眼圈阶段 ${stage} / ${config.closure.maxStage} · 眼皮闭合 ${(this.closure * 100).toFixed(0)}%`,
    );
    this.guide.setText(this.getGuideText(stage));
  }

  private finishAttempt(): void {
    if (this.finished) {
      return;
    }
    this.finished = true;
    this.input.off('pointerdown', this.handlePointerDown, this);
    sound.play(SOUND_SLOTS.fallAsleep);
    const targetSeconds = (LEVEL_THREE_CONFIG.targetHoldMs / 1_000).toFixed(0);
    const reachedSkipThreshold = canSkipSleepAttempt(
      this.elapsedMs,
      LEVEL_THREE_CONFIG.targetHoldMs,
    );
    this.failLevel({
      title: '眼睛完全闭上了',
      message: reachedSkipThreshold
        ? `眼睛坚持睁开了 ${(this.elapsedMs / 1_000).toFixed(1)} 秒，最终还是闭上了。`
        : `本次坚持 ${(this.elapsedMs / 1_000).toFixed(1)} 秒，还没到 ${targetSeconds} 秒眼皮就完全闭合。`,
      allowSkip: reachedSkipThreshold,
      allowRetry: true,
    });
  }
  private getGuideText(stage: number): string {
    const config = LEVEL_THREE_CONFIG;
    if (this.elapsedMs >= config.targetHoldMs) {
      return '已坚持 15 秒 · 眼睛即将完全闭合';
    }
    if (this.closure >= 0.72) {
      return '眼皮快要闭合了 · 快速点击画面';
    }
    if (stage >= 4) {
      return '黑眼圈加深 · 闭眼速度正在加快';
    }
    return '点击画面撑开眼皮 · 坚持到 15 秒';
  }
}

const level: LevelDefinition = {
  metadata,
  sceneClass: SleepLevelScene,
};



export default level;
