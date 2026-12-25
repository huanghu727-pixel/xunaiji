import type { LevelDefinition, LevelMetadata } from '../../game/contracts';
import { LevelScene } from '../../game/LevelScene';
import { ASSET_KEYS, prepareLevelAssets } from './assets/assetCatalog';
import { LEVEL_FIVE_CONFIG } from './config';
import { PRODUCTS } from './content';
import {
  advanceWealthDecay,
  applyPurchase,
  hasWealthFailed,
  isWealthSafe,
  type WealthStats,
} from './mechanics';

export const metadata: LevelMetadata = {
  id: 'level-05-wealth',
  title: '成为大款',
  order: 5,
  summary: '一边疯狂购物，一边控制负债和生命都不要失控。',
};

const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  fontSize: '20px',
  color: '#241b15',
  stroke: '#f5efe1',
  strokeThickness: 4,
};

class WealthLevelScene extends LevelScene {
  private stats: WealthStats = {
    debt: LEVEL_FIVE_CONFIG.stats.initialDebt,
    life: LEVEL_FIVE_CONFIG.stats.initialLife,
  };
  private elapsedMs = 0;
  private debtFill!: Phaser.GameObjects.Image;
  private lifeFill!: Phaser.GameObjects.Image;
  private debtText!: Phaser.GameObjects.Text;
  private lifeText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private feedbackText!: Phaser.GameObjects.Text;
  private player!: Phaser.GameObjects.Image;
  private finished = false;

  public constructor() {
    super(metadata.id);
  }

  protected preloadLevel(): void {
    prepareLevelAssets(this);
  }

  protected buildLevel(): void {
    const config = LEVEL_FIVE_CONFIG;
    this.stats = {
      debt: config.stats.initialDebt,
      life: config.stats.initialLife,
    };
    this.elapsedMs = 0;
    this.finished = false;

    this.cameras.main.setBackgroundColor('#faf8ef');
    this.add
      .image(0, 0, ASSET_KEYS.background)
      .setOrigin(0)
      .setDisplaySize(1280, 720)
      .setDepth(-20);
    this.add
      .text(42, 84, '商品浏览（占位）', {
        ...TEXT_STYLE,
        fontSize: '24px',
        color: '#4f8f7c',
      })
      .setDepth(20);
    this.add
      .image(980, 390, ASSET_KEYS.statusPanel)
      .setDisplaySize(390, 500)
      .setDepth(1);
    this.player = this.add
      .image(1120, 205, ASSET_KEYS.player)
      .setDisplaySize(80, 88)
      .setDepth(4);

    PRODUCTS.forEach((product, index) => {
      const position = config.products.positions[index];
      if (!position) {
        throw new Error(`第五关缺少第 ${index + 1} 个商品位置。`);
      }
      const card = this.add
        .image(position.x, position.y, ASSET_KEYS.productCard)
        .setDisplaySize(config.products.width, config.products.height)
        .setTint([0xb9f2e7, 0xf5d08a, 0xa9c8ff, 0xffb9a9][index] ?? 0xffffff)
        .setDepth(10);
      this.add
        .text(position.x - 55, position.y - 20, product.label, {
          ...TEXT_STYLE,
          fontSize: '19px',
        })
        .setOrigin(0.5)
        .setDepth(11);
      this.add
        .text(position.x - 55, position.y + 20, '点击购买', {
          ...TEXT_STYLE,
          fontSize: '15px',
          color: '#d8eef4',
        })
        .setOrigin(0.5)
        .setDepth(11);
      this.add
        .zone(position.x, position.y, config.products.width, config.products.height)
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
          if (!this.finished) {
            this.purchase(position.x, position.y, card);
          }
        });
    });

    this.add
      .image(config.ui.barX - config.ui.barWidth / 2, config.ui.debtBarY, ASSET_KEYS.meterFrame)
      .setOrigin(0, 0.5)
      .setDisplaySize(config.ui.barWidth, 26)
      .setDepth(10);
    this.add
      .image(config.ui.barX - config.ui.barWidth / 2, config.ui.lifeBarY, ASSET_KEYS.meterFrame)
      .setOrigin(0, 0.5)
      .setDisplaySize(config.ui.barWidth, 26)
      .setDepth(10);
    this.debtFill = this.add
      .image(
        config.ui.barX - config.ui.barWidth / 2 + 3,
        config.ui.debtBarY,
        ASSET_KEYS.meterFill,
      )
      .setOrigin(0, 0.5)
      .setTint(0xfb8a78)
      .setDepth(11);
    this.lifeFill = this.add
      .image(
        config.ui.barX - config.ui.barWidth / 2 + 3,
        config.ui.lifeBarY,
        ASSET_KEYS.meterFill,
      )
      .setOrigin(0, 0.5)
      .setTint(0x5eead4)
      .setDepth(11);
    this.add
      .image(config.ui.panelX + 34, config.ui.debtBarY - 58, ASSET_KEYS.debtIcon)
      .setDisplaySize(42, 42)
      .setDepth(12);
    this.add
      .image(config.ui.panelX + 34, config.ui.lifeBarY - 58, ASSET_KEYS.lifeIcon)
      .setDisplaySize(42, 42)
      .setDepth(12);
    this.debtText = this.add
      .text(config.ui.panelX + 66, config.ui.debtBarY - 77, '', {
        ...TEXT_STYLE,
        fontSize: '19px',
        color: '#9c4938',
      })
      .setDepth(12);
    this.lifeText = this.add
      .text(config.ui.panelX + 66, config.ui.lifeBarY - 77, '', {
        ...TEXT_STYLE,
        fontSize: '19px',
        color: '#4f8f7c',
      })
      .setDepth(12);
    this.timerText = this.add
      .text(980, 575, '', {
        ...TEXT_STYLE,
        fontSize: '24px',
        color: '#9c4938',
      })
      .setOrigin(0.5)
      .setDepth(12);
    this.feedbackText = this.add
      .text(640, 670, '点击商品：负债 +12 · 生命 +12', {
        ...TEXT_STYLE,
        fontSize: '17px',
        color: '#5d4939',
      })
      .setOrigin(0.5)
      .setDepth(20);

    this.refresh();
  }

  public update(_time: number, delta: number): void {
    if (this.finished) {
      return;
    }
    this.elapsedMs += delta;
    this.stats = advanceWealthDecay(this.stats, LEVEL_FIVE_CONFIG.stats, delta);
    if (hasWealthFailed(this.stats, LEVEL_FIVE_CONFIG.stats)) {
      this.failForStats();
      return;
    }
    this.refresh();
    if (this.elapsedMs >= LEVEL_FIVE_CONFIG.targetDurationMs) {
      this.finished = true;
      this.completeLevel();
    }
  }

  private purchase(x: number, y: number, card: Phaser.GameObjects.Image): void {
    this.stats = applyPurchase(this.stats, LEVEL_FIVE_CONFIG.stats);
    this.feedbackText.setText('购买完成：负债 +12 · 生命 +12');
    this.tweens.add({
      targets: card,
      scaleX: card.scaleX * 1.04,
      scaleY: card.scaleY * 1.04,
      yoyo: true,
      duration: 100,
    });
    const burst = this.add
      .image(x, y, ASSET_KEYS.purchaseBurst)
      .setDisplaySize(150, 150)
      .setDepth(30)
      .setAlpha(0.82);
    this.tweens.add({
      targets: burst,
      alpha: 0,
      scaleX: 1.35,
      scaleY: 1.35,
      duration: 260,
      onComplete: () => burst.destroy(),
    });
    this.player.setTint(0xffd27c);
    this.time.delayedCall(160, () => {
      if (this.player.active) {
        this.player.clearTint();
      }
    });
    this.refresh();

    if (hasWealthFailed(this.stats, LEVEL_FIVE_CONFIG.stats)) {
      this.failForStats();
    }
  }

  private failForStats(): void {
    if (this.finished) {
      return;
    }
    this.finished = true;
    const debtFailed =
      this.stats.debt >= LEVEL_FIVE_CONFIG.stats.debtFailureThreshold;
    this.failLevel({
      title: '财务状态失控',
      message: debtFailed
        ? '负债已经达到上限，购物变成了无法承受的负担。'
        : '生命已经降到下限，无法继续维持这场购物。',
      allowSkip: false,
      allowRetry: true,
    });
  }

  private refresh(): void {
    const config = LEVEL_FIVE_CONFIG;
    const displayMax = config.stats.displayMax;
    const debtRatio = Math.min(1, Math.max(0, this.stats.debt / displayMax));
    const lifeRatio = Math.min(1, Math.max(0, this.stats.life / displayMax));
    const fillWidth = config.ui.barWidth - 6;
    this.debtFill.setDisplaySize(Math.max(1, debtRatio * fillWidth), 16);
    this.lifeFill.setDisplaySize(Math.max(1, lifeRatio * fillWidth), 16);
    this.debtText.setText(
      `负债 ${Math.max(0, this.stats.debt).toFixed(0)} / ${config.stats.debtFailureThreshold}（越低越安全）`,
    );
    this.lifeText.setText(
      `生命 ${Math.max(0, this.stats.life).toFixed(0)}（必须高于 0）`,
    );
    this.timerText.setText(
      `剩余 ${Math.max(0, (config.targetDurationMs - this.elapsedMs) / 1_000).toFixed(1)} 秒`,
    );
    if (!isWealthSafe(this.stats, config.stats)) {
      this.feedbackText.setColor('#ff9b8c');
    }
  }
}

const level: LevelDefinition = {
  metadata,
  sceneClass: WealthLevelScene,
};

export default level;