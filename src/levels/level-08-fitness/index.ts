import type { LevelDefinition, LevelMetadata } from '../../game/contracts';
import { LevelScene } from '../../game/LevelScene';
import { ASSET_KEYS, prepareLevelAssets } from './assets/assetCatalog';
import { LEVEL_EIGHT_CONFIG } from './config';
import { advanceTremor, hasFitnessFailed, reduceTremor } from './mechanics';

export const metadata: LevelMetadata = {
  id: 'level-08-fitness',
  title: '健身',
  order: 8,
  summary: '用快速点击压住不断增加的双腿颤抖，坚持三十秒举起哑铃。',
};

const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  fontSize: '20px',
  color: '#241b15',
  stroke: '#f5efe1',
  strokeThickness: 2,
};

class FitnessLevelScene extends LevelScene {
  private leftLeg!: Phaser.GameObjects.Image;
  private rightLeg!: Phaser.GameObjects.Image;
  private dumbbell!: Phaser.GameObjects.Image;
  private player!: Phaser.GameObjects.Image;
  private meterFill!: Phaser.GameObjects.Image;
  private statusText!: Phaser.GameObjects.Text;
  private meterText!: Phaser.GameObjects.Text;
  private dangerVignette!: Phaser.GameObjects.Image;
  private tremor: number = LEVEL_EIGHT_CONFIG.tremor.initial;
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
    const config = LEVEL_EIGHT_CONFIG;
    this.tremor = config.tremor.initial;
    this.elapsedMs = 0;
    this.lastClickAt = Number.NEGATIVE_INFINITY;
    this.finished = false;

    this.cameras.main.setBackgroundColor('#faf8ef');
    this.add.image(0, 0, ASSET_KEYS.background).setOrigin(0).setDisplaySize(1280, 720).setDepth(-20);
    this.add
      .image(config.layout.benchX, config.layout.benchY, ASSET_KEYS.bench)
      .setDisplaySize(650, 140)
      .setDepth(1);
    this.player = this.add
      .image(config.layout.playerX, config.layout.playerY, ASSET_KEYS.player)
      .setDisplaySize(140, 100)
      .setAngle(90)
      .setDepth(3);
    this.leftLeg = this.add
      .image(config.layout.leftLegX, config.layout.legY, ASSET_KEYS.leg)
      .setDisplaySize(140, 70)
      .setAngle(-8)
      .setDepth(5);
    this.rightLeg = this.add
      .image(config.layout.rightLegX, config.layout.legY, ASSET_KEYS.leg)
      .setDisplaySize(140, 70)
      .setAngle(8)
      .setDepth(5);
    this.dumbbell = this.add
      .image(config.layout.dumbbellX, config.layout.dumbbellY, ASSET_KEYS.dumbbell)
      .setDisplaySize(280, 70)
      .setDepth(7);

    this.add
      .image(config.ui.meterX, config.ui.meterY, ASSET_KEYS.meterFrame)
      .setOrigin(0, 0.5)
      .setDisplaySize(config.ui.meterWidth, 30)
      .setDepth(20);
    this.meterFill = this.add
      .image(config.ui.meterX + 4, config.ui.meterY, ASSET_KEYS.meterFill)
      .setOrigin(0, 0.5)
      .setTint(0x5eead4)
      .setDepth(21);
    this.statusText = this.add
      .text(config.ui.panelX, config.ui.panelY, '', { ...TEXT_STYLE, fontSize: '22px' })
      .setDepth(100);
    this.meterText = this.add
      .text(config.ui.panelX, config.ui.panelY + 48, '', {
        ...TEXT_STYLE,
        color: '#9c4938',
      })
      .setDepth(100);
    this.add
      .text(640, 665, '快速点击整个画面压住颤抖；按住鼠标不会连续降低', {
        ...TEXT_STYLE,
        fontSize: '18px',
        color: '#5d4939',
      })
      .setOrigin(0.5)
      .setDepth(100);
    this.dangerVignette = this.add
      .image(0, 0, ASSET_KEYS.dangerVignette)
      .setOrigin(0)
      .setDisplaySize(1280, 720)
      .setAlpha(0)
      .setDepth(90);

    this.input.on('pointerdown', this.handlePointerDown, this);
    this.refresh();
  }

  public update(_time: number, delta: number): void {
    if (this.finished) {
      return;
    }
    const config = LEVEL_EIGHT_CONFIG;
    this.elapsedMs += delta;
    this.tremor = advanceTremor(
      this.tremor,
      delta,
      config.tremor.growthPerSecond,
      config.tremor.failureThreshold,
    );
    this.updateShake();
    this.refresh();
    if (hasFitnessFailed(this.tremor, config.tremor.failureThreshold)) {
      this.dropDumbbell();
      return;
    }
    if (this.elapsedMs >= config.durationMs) {
      this.finished = true;
      this.completeLevel();
    }
  }

  protected teardownLevel(): void {
    this.input.off('pointerdown', this.handlePointerDown, this);
  }

  private readonly handlePointerDown = (pointer: Phaser.Input.Pointer): void => {
    if (this.finished) {
      return;
    }
    const config = LEVEL_EIGHT_CONFIG.tremor;
    if (this.time.now - this.lastClickAt < config.clickCooldownMs) {
      return;
    }
    this.lastClickAt = this.time.now;
    this.tremor = reduceTremor(this.tremor, config.clickReduction);
    const burst = this.add
      .image(pointer.worldX, pointer.worldY, ASSET_KEYS.clickBurst)
      .setDisplaySize(160, 160)
      .setAlpha(0.85)
      .setDepth(50);
    this.tweens.add({
      targets: burst,
      alpha: 0,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 220,
      onComplete: () => burst.destroy(),
    });
    this.refresh();
  };

  private updateShake(): void {
    const config = LEVEL_EIGHT_CONFIG.layout;
    const intensity = this.tremor / LEVEL_EIGHT_CONFIG.tremor.failureThreshold;
    const phase = this.elapsedMs * 0.045;
    const xOffset = Math.sin(phase) * intensity * 16;
    const yOffset = Math.cos(phase * 1.3) * intensity * 7;
    this.leftLeg
      .setPosition(config.leftLegX + xOffset, config.legY + yOffset)
      .setAngle(-8 - intensity * 8);
    this.rightLeg
      .setPosition(config.rightLegX - xOffset, config.legY - yOffset)
      .setAngle(8 + intensity * 8);
    this.dumbbell
      .setPosition(config.dumbbellX + xOffset * 0.8, config.dumbbellY + yOffset - intensity * 5)
      .setAngle(Math.sin(phase * 0.8) * intensity * 5);
    this.player.setAngle(90 + intensity * 4);
  }

  private dropDumbbell(): void {
    if (this.finished) {
      return;
    }
    this.finished = true;
    this.input.off('pointerdown', this.handlePointerDown, this);
    this.tweens.add({
      targets: this.dumbbell,
      y: this.dumbbell.y + 260,
      x: this.dumbbell.x + 140,
      angle: this.dumbbell.angle + 75,
      alpha: 0.35,
      duration: 600,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        this.failLevel({
          title: '哑铃掉落',
          message: '腿部颤抖超过上限，没能坚持到 30 秒。',
          allowSkip: false,
          allowRetry: true,
        });
      },
    });
  }

  private refresh(): void {
    const config = LEVEL_EIGHT_CONFIG;
    const ratio = Math.min(1, this.tremor / config.tremor.failureThreshold);
    this.meterFill
      .setDisplaySize(Math.max(1, (config.ui.meterWidth - 8) * ratio), 18)
      .setTint(ratio > 0.75 ? 0xfb8a78 : ratio > 0.45 ? 0xf6bd55 : 0x5eead4);
    this.statusText.setText(
      `坚持 ${(Math.min(this.elapsedMs, config.durationMs) / 1_000).toFixed(1)} / ${(config.durationMs / 1_000).toFixed(0)} 秒`,
    );
    this.meterText.setText(`腿部颤抖 ${this.tremor.toFixed(0)} / ${config.tremor.failureThreshold}`);
    this.dangerVignette.setAlpha(Math.max(0, (ratio - 0.55) / 0.45) * 0.55);
  }
}

const level: LevelDefinition = {
  metadata,
  sceneClass: FitnessLevelScene,
};

export default level;