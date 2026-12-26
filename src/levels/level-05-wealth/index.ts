import type { LevelDefinition, LevelMetadata } from '../../game/contracts';
import { LevelGuide } from '../../game/LevelGuide';
import { LevelScene } from '../../game/LevelScene';
import { getCountdownTick } from '../../shared/audio/countdown';
import { FLOW_SOUND_SLOTS } from '../../shared/audio/flowSounds';
import { sound } from '../../shared/audio/soundEngine';
import {
  ASSET_KEYS,
  PRODUCT_ICON_KEYS,
  prepareLevelAssets,
} from './assets/assetCatalog';
import { LEVEL_SOUNDS, SOUND_SLOTS } from './assets/soundSlots';
import { LEVEL_FIVE_CONFIG } from './config';
import { PRODUCTS } from './content';
import {
  advanceDebtDecay,
  advanceHealth,
  applyPurchase,
  getDebtRatio,
  getHealthRatio,
  hasDebtFailed,
  hasHealthFailed,
  restoreHealth,
} from './mechanics';

export const metadata: LevelMetadata = {
  id: 'level-05-wealth',
  title: '成为大款',
  order: 5,
  summary: '购买商品恢复生命并增加负债，在两项资源失衡前坚持十秒。',
};

const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  fontSize: '20px',
  color: '#241b15',
  stroke: '#f5efe1',
  strokeThickness: 2,
};

class WealthLevelScene extends LevelScene {
  private debt: number = LEVEL_FIVE_CONFIG.stats.initialDebt;
  private health: number = LEVEL_FIVE_CONFIG.health.initial;
  private holdMs = 0;
  private healthFill!: Phaser.GameObjects.Image;
  private healthText!: Phaser.GameObjects.Text;
  private debtFill!: Phaser.GameObjects.Image;
  private debtText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private guide!: LevelGuide;
  private feedbackMessage = '';
  private feedbackUntil = 0;
  private player!: Phaser.GameObjects.Image;
  private finished = false;
  private nextWarningAt = 0;
  private lastCountdownSecond: number | null = null;

  public constructor() {
    super(metadata.id);
  }

  protected preloadLevel(): void {
    prepareLevelAssets(this);
    sound.register(LEVEL_SOUNDS);
  }

  protected buildLevel(): void {
    const config = LEVEL_FIVE_CONFIG;
    this.debt = config.stats.initialDebt;
    this.health = config.health.initial;
    this.holdMs = 0;
    this.feedbackMessage = '';
    this.feedbackUntil = 0;
    this.finished = false;
    this.nextWarningAt = 0;
    this.lastCountdownSecond = null;

    this.cameras.main.setBackgroundColor('#faf8ef');
    this.add
      .image(0, 0, ASSET_KEYS.background)
      .setOrigin(0)
      .setDisplaySize(1280, 720)
      .setDepth(-20);
    this.add
      .image(980, 390, ASSET_KEYS.statusPanel)
      .setDisplaySize(390, 500)
      .setDepth(1);
    this.player = this.add
      .image(1120, 218, ASSET_KEYS.player)
      .setDisplaySize(120, 132)
      .setDepth(4);
    this.guide = new LevelGuide(this);

    PRODUCTS.forEach((product, index) => {
      const position = config.products.positions[index];
      const iconKey = PRODUCT_ICON_KEYS[index];
      if (!position || !iconKey) {
        throw new Error(`第五关缺少第 ${index + 1} 个商品配置。`);
      }
      const card = this.add
        .image(position.x, position.y, ASSET_KEYS.productCard)
        .setDisplaySize(config.products.width, config.products.height)
        .setDepth(10);
      this.add
        .image(position.x - 64, position.y - 4, iconKey)
        .setDisplaySize(104, 100)
        .setDepth(11);
      this.add
        .text(position.x + 42, position.y - 28, product.label, {
          ...TEXT_STYLE,
          fontSize: '20px',
        })
        .setOrigin(0.5)
        .setDepth(11);
      this.add
        .text(
          position.x + 58,
          position.y + 8,
          `负债 +${product.debtGain} · 生命 +${config.health.purchaseHeal}`,
          {
            ...TEXT_STYLE,
            fontSize: '14px',
            color: '#9c4938',
          },
        )
        .setOrigin(0.5)
        .setDepth(11);
      this.add
        .text(position.x + 42, position.y + 38, '点击购买', {
          ...TEXT_STYLE,
          fontSize: '15px',
          color: '#5d4939',
        })
        .setOrigin(0.5)
        .setDepth(11);
      this.add
        .zone(position.x, position.y, config.products.width, config.products.height)
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
          if (!this.finished) {
            this.purchase(
              position.x,
              position.y,
              card,
              product.label,
              product.debtGain,
            );
          }
        });
    });

    this.add
      .image(config.ui.barX - config.ui.barWidth / 2, config.ui.healthBarY, ASSET_KEYS.meterFrame)
      .setOrigin(0, 0.5)
      .setDisplaySize(config.ui.barWidth, 26)
      .setDepth(10);
    this.healthFill = this.add
      .image(
        config.ui.barX - config.ui.barWidth / 2 + 3,
        config.ui.healthBarY,
        ASSET_KEYS.meterFill,
      )
      .setOrigin(0, 0.5)
      .setTint(0x6f9f62)
      .setDepth(11);
    this.add
      .image(config.ui.panelX + 18, config.ui.healthBarY - 58, ASSET_KEYS.healthIcon)
      .setDisplaySize(42, 42)
      .setDepth(12);
    this.healthText = this.add
      .text(config.ui.panelX + 48, config.ui.healthBarY - 77, '', {
        ...TEXT_STYLE,
        fontSize: '20px',
        color: '#4f7045',
      })
      .setDepth(12);
    this.add
      .image(config.ui.barX - config.ui.barWidth / 2, config.ui.debtBarY, ASSET_KEYS.meterFrame)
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
    this.add
      .image(config.ui.panelX + 18, config.ui.debtBarY - 58, ASSET_KEYS.debtIcon)
      .setDisplaySize(42, 42)
      .setDepth(12);
    this.debtText = this.add
      .text(config.ui.panelX + 48, config.ui.debtBarY - 77, '', {
        ...TEXT_STYLE,
        fontSize: '20px',
        color: '#9c4938',
      })
      .setDepth(12);
    this.timerText = this.add
      .text(980, 565, '', {
        ...TEXT_STYLE,
        fontSize: '23px',
        color: '#9c4938',
      })
      .setOrigin(0.5)
      .setDepth(12);

    this.refresh();
    sound.startLoop(SOUND_SLOTS.bgm);
    sound.startLoop(SOUND_SLOTS.heartbeat, { volume: 0 });
  }

  public update(time: number, delta: number): void {
    if (this.finished) {
      return;
    }
    this.health = advanceHealth(this.health, LEVEL_FIVE_CONFIG.health, delta);
    if (hasHealthFailed(this.health)) {
      this.failForHealth();
      return;
    }
    this.debt = advanceDebtDecay(this.debt, LEVEL_FIVE_CONFIG.stats, delta);
    if (hasDebtFailed(this.debt, LEVEL_FIVE_CONFIG.stats.debtLimit)) {
      this.failForDebt();
      return;
    }
    // 生命越低心跳越响；负债接近上限时告警；最后三秒加入倒计时提示。
    const lowHealth = Phaser.Math.Clamp((45 - this.health) / 45, 0, 1);
    sound.setLoop(SOUND_SLOTS.heartbeat, {
      volume: lowHealth,
      rate: 0.9 + lowHealth * 0.5,
    });
    if (
      this.debt >= LEVEL_FIVE_CONFIG.stats.debtLimit - 3 &&
      time >= this.nextWarningAt
    ) {
      sound.play(SOUND_SLOTS.warning);
      this.nextWarningAt = time + 600;
    }
    const tick = getCountdownTick(
      LEVEL_FIVE_CONFIG.targetHoldMs - this.holdMs,
      this.lastCountdownSecond,
    );
    this.lastCountdownSecond = tick.second;
    if (tick.play) {
      sound.play(FLOW_SOUND_SLOTS.countdownTick);
    }

    this.holdMs += Math.max(0, delta);
    this.refresh();
    if (this.holdMs >= LEVEL_FIVE_CONFIG.targetHoldMs) {
      this.finished = true;
      this.completeLevel();
    }
  }

  private purchase(
    x: number,
    y: number,
    card: Phaser.GameObjects.Image,
    productLabel: string,
    debtGain: number,
  ): void {
    const previousHealth = this.health;
    this.debt = applyPurchase(this.debt, debtGain);
    this.health = restoreHealth(
      this.health,
      LEVEL_FIVE_CONFIG.health.purchaseHeal,
      LEVEL_FIVE_CONFIG.health.max,
    );
    const healed = this.health - previousHealth;
    sound.play(SOUND_SLOTS.buy);
    this.showFeedback(
      `购买${productLabel}：负债 +${debtGain} · 生命 +${healed.toFixed(0)}`,
    );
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

    if (hasDebtFailed(this.debt, LEVEL_FIVE_CONFIG.stats.debtLimit)) {
      this.failForDebt();
    }
  }

  private failForHealth(): void {
    if (this.finished) {
      return;
    }
    this.finished = true;
    sound.play(SOUND_SLOTS.collapse);
    this.failLevel({
      title: '生命耗尽',
      message: '生命值已经降到 0。购买商品可以恢复生命值。',
      allowSkip: false,
      allowRetry: true,
    });
  }

  private failForDebt(): void {
    if (this.finished) {
      return;
    }
    this.finished = true;
    sound.play(SOUND_SLOTS.debtCrash);
    this.failLevel({
      title: '负债超过安全线',
      message: '负债已经达到 20，无法继续维持这场购物。',
      allowSkip: false,
      allowRetry: true,
    });
  }

  protected teardownLevel(): void {
    sound.stopLoop(SOUND_SLOTS.bgm);
    sound.stopLoop(SOUND_SLOTS.heartbeat);
  }

  private refresh(): void {
    const config = LEVEL_FIVE_CONFIG;
    const debtRatio = getDebtRatio(this.debt, config.stats.displayMax);
    const healthRatio = getHealthRatio(this.health, config.health.max);
    const fillWidth = config.ui.barWidth - 6;
    this.healthFill
      .setDisplaySize(Math.max(1, healthRatio * fillWidth), 16)
      .setTint(healthRatio > 0.55 ? 0x6f9f62 : healthRatio > 0.3 ? 0xd6a84f : 0xfb8a78);
    this.healthText
      .setText(`生命 ${Math.max(0, this.health).toFixed(0)} / ${config.health.max}`)
      .setColor(healthRatio <= 0.3 ? '#9c4938' : '#4f7045');
    this.debtFill.setDisplaySize(Math.max(1, debtRatio * fillWidth), 16);
    this.debtText.setText(
      `负债 ${Math.max(0, this.debt).toFixed(0)} / ${config.stats.debtLimit}（必须低于 20）`,
    );
    this.timerText.setText(
      `安全保持  ${(this.holdMs / 1_000).toFixed(1)} / ${(config.targetHoldMs / 1_000).toFixed(0)} 秒`,
    );
    this.syncGuide();
  }
  private syncGuide(): void {
    if (this.time.now < this.feedbackUntil) {
      this.guide.setText(this.feedbackMessage);
      return;
    }
    if (this.health <= 30) {
      this.guide.setText('生命偏低 · 点击商品恢复生命');
      return;
    }
    if (this.debt >= LEVEL_FIVE_CONFIG.stats.debtLimit - 3) {
      this.guide.setText('负债接近 20 · 谨慎购买并等待负债下降');
      return;
    }
    const remainingSeconds = Math.max(
      0,
      (LEVEL_FIVE_CONFIG.targetHoldMs - this.holdMs) / 1_000,
    );
    this.guide.setText(`点击商品恢复生命 · 保持安全 ${remainingSeconds.toFixed(1)} 秒`);
  }

  private showFeedback(message: string): void {
    this.feedbackMessage = message;
    this.feedbackUntil = this.time.now + 1_500;
    this.guide.setText(message);
  }
}

const level: LevelDefinition = {
  metadata,
  sceneClass: WealthLevelScene,
};

export default level;
