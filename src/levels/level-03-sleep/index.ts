import type { LevelDefinition, LevelMetadata } from '../../game/contracts';
import { LevelScene } from '../../game/LevelScene';
import { ASSET_KEYS, prepareLevelAssets } from './assets/assetCatalog';
import { LEVEL_THREE_CONFIG } from './config';
import {
  canSkipSleepAttempt,
  getDarkCircleAlpha,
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
  private upperLid!: Phaser.GameObjects.Image;
  private lowerLid!: Phaser.GameObjects.Image;
  private darkCircle!: Phaser.GameObjects.Image;
  private statusText!: Phaser.GameObjects.Text;
  private stageText!: Phaser.GameObjects.Text;
  private closure = 0;
  private elapsedMs = 0;
  private lastClickAt = Number.NEGATIVE_INFINITY;
  private finished = false;

  public constructor() {
    super(metadata.id);
  }

  protected preloadLevel(): void {
    prepareLevelAssets(this);
  }

  protected buildLevel(): void {
    this.closure = 0;
    this.elapsedMs = 0;
    this.lastClickAt = Number.NEGATIVE_INFINITY;
    this.finished = false;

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
      .setDepth(1);
    this.add
      .image(config.head.x, config.head.y, ASSET_KEYS.playerHead)
      .setDisplaySize(config.head.displayWidth, config.head.displayHeight)
      .setDepth(3);

    this.darkCircle = this.add
      .image(eye.centerX, eye.centerY + 8, ASSET_KEYS.darkCircle)
      .setDisplaySize(160, 100)
      .setAlpha(0)
      .setDepth(4);
    this.add
      .image(eye.centerX, eye.centerY, ASSET_KEYS.eyeOpen)
      .setDisplaySize(126, 78)
      .setDepth(5);
    this.upperLid = this.add
      .image(eye.centerX, eye.openTopY, ASSET_KEYS.upperLid)
      .setOrigin(0.5, 1)
      .setDisplaySize(150, 60)
      .setDepth(6);
    this.lowerLid = this.add
      .image(eye.centerX, eye.openBottomY, ASSET_KEYS.lowerLid)
      .setOrigin(0.5, 0)
      .setDisplaySize(150, 55)
      .setDepth(6);

    this.add
      .image(config.ui.panelImageX, config.ui.panelImageY, ASSET_KEYS.hudPanel)
      .setOrigin(0)
      .setDisplaySize(config.ui.panelWidth, config.ui.panelHeight)
      .setDepth(99)
      .setScrollFactor(0);
    this.statusText = this.add
      .text(config.ui.panelX, config.ui.panelY, '', {
        ...TEXT_STYLE,
        fontSize: '22px',
      })
      .setDepth(100)
      .setScrollFactor(0);
    this.stageText = this.add
      .text(config.ui.panelX, config.ui.panelY + 42, '', {
        ...TEXT_STYLE,
        fontSize: '19px',
        color: '#f4bf4f',
      })
      .setDepth(100)
      .setScrollFactor(0);
    this.add
      .text(640, 674, '点击画面撑开眼皮；黑眼圈每深一层，闭合速度都会提高', {
        ...TEXT_STYLE,
        fontSize: '18px',
        color: '#ffe7a8',
      })
      .setOrigin(0.5)
      .setDepth(100);

    this.input.on('pointerdown', this.handlePointerDown, this);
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
    this.updateVisuals();

    if (this.closure >= 1) {
      this.finishAttempt();
    }
  }

  protected teardownLevel(): void {
    this.input.off('pointerdown', this.handlePointerDown, this);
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
    const eye = config.eye;
    const closureRange = eye.openBottomY - eye.openTopY;
    this.upperLid.setY(eye.openTopY + this.closure * closureRange);
    this.lowerLid.setY(eye.openBottomY - this.closure * eye.lowerLidTravelPx);
    this.darkCircle.setAlpha(getDarkCircleAlpha(stage, config.closure.maxStage));
    this.darkCircle.setScale(1 + stage * 0.018);
    this.statusText.setText(
      `睁眼时间  ${(this.elapsedMs / 1_000).toFixed(1)} / ${(config.targetHoldMs / 1_000).toFixed(0)} 秒`,
    );
    this.stageText.setText(
      `黑眼圈阶段 ${stage} / ${config.closure.maxStage} · 眼皮闭合 ${(this.closure * 100).toFixed(0)}%`,
    );
  }

  private finishAttempt(): void {
    if (this.finished) {
      return;
    }
    this.finished = true;
    this.input.off('pointerdown', this.handlePointerDown, this);
    const targetSeconds = (LEVEL_THREE_CONFIG.targetHoldMs / 1_000).toFixed(0);
    const reachedSkipThreshold = canSkipSleepAttempt(
      this.elapsedMs,
      LEVEL_THREE_CONFIG.targetHoldMs,
    );
    this.failLevel({
      title: '眼睛完全闭上了',
      message: reachedSkipThreshold
        ? `这次坚持了 ${(this.elapsedMs / 1_000).toFixed(1)} 秒，最终眼皮还是闭上了。`
        : `本次坚持 ${(this.elapsedMs / 1_000).toFixed(1)} 秒，还没到 ${targetSeconds} 秒眼皮就完全闭合。`,
      allowSkip: reachedSkipThreshold,
      allowRetry: true,
    });
  }
}

const level: LevelDefinition = {
  metadata,
  sceneClass: SleepLevelScene,
};

export default level;
