import type { LevelDefinition, LevelMetadata } from '../../game/contracts';
import { LevelGuide } from '../../game/LevelGuide';
import { LevelScene } from '../../game/LevelScene';
import { getCountdownTick } from '../../shared/audio/countdown';
import { FLOW_SOUND_SLOTS } from '../../shared/audio/flowSounds';
import { sound } from '../../shared/audio/soundEngine';
import { ASSET_KEYS, prepareLevelAssets } from './assets/assetCatalog';
import { LEVEL_SOUNDS, SOUND_SLOTS } from './assets/soundSlots';
import { LEVEL_EIGHT_CONFIG } from './config';
import {
  advanceStamina,
  getStaminaDrainPerSecond,
  getStrainLevel,
  hasStaminaFailed,
  restoreStamina,
} from './mechanics';

export const metadata: LevelMetadata = {
  id: 'level-08-fitness',
  title: '健身',
  order: 8,
  summary: '不断点击屏幕补充体力，举起杠铃坚持十秒。',
};

const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  fontSize: '20px',
  color: '#fff0c7',
  stroke: '#1a1014',
  strokeThickness: 3,
};

const SWEAT_ORIGINS = [
  { x: 470, y: 420, drift: -10 },
  { x: 706, y: 300, drift: 8 },
  { x: 654, y: 260, drift: -6 },
  { x: 535, y: 355, drift: 10 },
] as const;

class FitnessLevelScene extends LevelScene {
  private bird!: Phaser.GameObjects.Image;
  private leftArm!: Phaser.GameObjects.Image;
  private rightArm!: Phaser.GameObjects.Image;
  private dumbbell!: Phaser.GameObjects.Image;
  private dumbbellGhost!: Phaser.GameObjects.Image;
  private meterFill!: Phaser.GameObjects.Image;
  private statusText!: Phaser.GameObjects.Text;
  private staminaText!: Phaser.GameObjects.Text;
  private guide!: LevelGuide;
  private dangerVignette!: Phaser.GameObjects.Image;
  private stamina: number = LEVEL_EIGHT_CONFIG.stamina.initial;
  private elapsedMs = 0;
  private lastClickAt = Number.NEGATIVE_INFINITY;
  private liftPulse = 0;
  private sweatAccumulatorMs = 0;
  private sweatIndex = 0;
  private finished = false;
  private lastCountdownSecond: number | null = null;

  public constructor() {
    super(metadata.id);
  }

  protected preloadLevel(): void {
    prepareLevelAssets(this);
    sound.register(LEVEL_SOUNDS);
  }

  protected buildLevel(): void {
    const config = LEVEL_EIGHT_CONFIG;
    this.stamina = config.stamina.initial;
    this.elapsedMs = 0;
    this.lastClickAt = Number.NEGATIVE_INFINITY;
    this.liftPulse = 0.7;
    this.sweatAccumulatorMs = 0;
    this.sweatIndex = 0;
    this.finished = false;
    this.lastCountdownSecond = null;

    this.cameras.main.setBackgroundColor('#151221');
    this.add
      .image(0, 0, ASSET_KEYS.background)
      .setOrigin(0)
      .setDisplaySize(1280, 720)
      .setDepth(-20);
    this.dumbbellGhost = this.add
      .image(config.layout.dumbbellX, config.layout.dumbbellY, ASSET_KEYS.dumbbell)
      .setDisplaySize(config.layout.dumbbellWidth, config.layout.dumbbellHeight)
      .setTint(0xb74c3c)
      .setAlpha(0.08)
      .setDepth(6);
    this.dumbbell = this.add
      .image(config.layout.dumbbellX, config.layout.dumbbellY, ASSET_KEYS.dumbbell)
      .setDisplaySize(config.layout.dumbbellWidth, config.layout.dumbbellHeight)
      .setDepth(7);
    this.bird = this.add
      .image(config.layout.birdX, config.layout.birdY, ASSET_KEYS.playerBody)
      .setOrigin(0.5, 1)
      .setDisplaySize(config.layout.birdWidth, config.layout.birdHeight)
      .setDepth(8);
    this.leftArm = this.add
      .image(
        config.layout.leftShoulderX,
        config.layout.shoulderY,
        ASSET_KEYS.playerArm,
      )
      .setOrigin(0.5, 1)
      .setDisplaySize(config.layout.armWidth, config.layout.armHeight)
      .setDepth(9);
    this.rightArm = this.add
      .image(
        config.layout.rightShoulderX,
        config.layout.shoulderY,
        ASSET_KEYS.playerArm,
      )
      .setOrigin(0.5, 1)
      .setFlipX(true)
      .setDisplaySize(config.layout.armWidth, config.layout.armHeight)
      .setDepth(9);

    this.guide = new LevelGuide(this);
    this.add
      .image(config.ui.meterX, config.ui.meterY, ASSET_KEYS.meterFrame)
      .setOrigin(0, 0.5)
      .setDisplaySize(config.ui.meterWidth, 30)
      .setDepth(100);
    this.meterFill = this.add
      .image(config.ui.meterX + 4, config.ui.meterY, ASSET_KEYS.meterFill)
      .setOrigin(0, 0.5)
      .setTint(0x5eead4)
      .setDepth(101);
    this.statusText = this.add
      .text(config.ui.statusX, config.ui.statusY, '', {
        ...TEXT_STYLE,
        fontSize: '22px',
      })
      .setDepth(102);
    this.staminaText = this.add
      .text(config.ui.statusX, config.ui.staminaY, '', {
        ...TEXT_STYLE,
        fontSize: '19px',
        color: '#f4bf4f',
      })
      .setDepth(102);
    this.dangerVignette = this.add
      .image(0, 0, ASSET_KEYS.dangerVignette)
      .setOrigin(0)
      .setDisplaySize(1280, 720)
      .setAlpha(0)
      .setDepth(90);

    this.input.on('pointerdown', this.handlePointerDown, this);
    sound.startLoop(SOUND_SLOTS.bgm);
    sound.startLoop(SOUND_SLOTS.heartbeat, { volume: 0 });
    this.updateVisuals();
    this.refresh();
  }

  public update(_time: number, delta: number): void {
    if (this.finished) {
      return;
    }
    const config = LEVEL_EIGHT_CONFIG;
    this.elapsedMs += delta;
    if (this.elapsedMs >= config.durationMs) {
      this.finished = true;
      this.completeLevel();
      return;
    }

    const drainPerSecond = getStaminaDrainPerSecond(
      this.failureCount,
      this.elapsedMs,
      config.stamina,
    );
    this.stamina = advanceStamina(this.stamina, delta, drainPerSecond);
    // 体力越低心跳越响越快；最后三秒加入倒计时提示。
    const strain = getStrainLevel(this.stamina, config.stamina.max);
    sound.setLoop(SOUND_SLOTS.heartbeat, {
      volume: Phaser.Math.Clamp((strain - 0.45) / 0.55, 0, 1),
      rate: 0.9 + strain * 0.6,
    });
    const tick = getCountdownTick(
      config.durationMs - this.elapsedMs,
      this.lastCountdownSecond,
    );
    this.lastCountdownSecond = tick.second;
    if (tick.play) {
      sound.play(FLOW_SOUND_SLOTS.countdownTick);
    }
    this.liftPulse = Math.max(0, this.liftPulse - (delta / 1_000) * 4.5);
    this.sweatAccumulatorMs += delta;
    this.updateVisuals();
    this.refresh();
    this.updatePassiveSweat();
    if (hasStaminaFailed(this.stamina)) {
      this.dropDumbbell();
    }
  }

  protected teardownLevel(): void {
    this.input.off('pointerdown', this.handlePointerDown, this);
    sound.stopLoop(SOUND_SLOTS.bgm);
    sound.stopLoop(SOUND_SLOTS.heartbeat);
  }

  private readonly handlePointerDown = (pointer: Phaser.Input.Pointer): void => {
    if (this.finished) {
      return;
    }
    const config = LEVEL_EIGHT_CONFIG.stamina;
    if (this.time.now - this.lastClickAt < config.clickCooldownMs) {
      return;
    }
    this.lastClickAt = this.time.now;
    this.stamina = restoreStamina(this.stamina, config.clickGain, config.max);
    this.liftPulse = 1;
    // 体力越足，发力声越轻快。
    sound.play(SOUND_SLOTS.lift, { rate: 0.9 + (this.stamina / config.max) * 0.3 });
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
    this.spawnEffortSweat();
    this.updateVisuals();
    this.refresh();
  };

  private updateVisuals(): void {
    const config = LEVEL_EIGHT_CONFIG;
    const strain = getStrainLevel(this.stamina, config.stamina.max);
    const seconds = this.elapsedMs / 1_000;
    const breath = Math.sin(seconds * config.animation.breathSpeed);
    const trembleSpeed =
      config.animation.trembleSpeed +
      strain * config.animation.trembleIncrease;
    const tremble =
      Math.sin(seconds * trembleSpeed) +
      Math.sin(seconds * trembleSpeed * 1.73) * 0.35;
    const shakeX = tremble * strain * config.animation.maxHorizontalShake;
    const shakeY =
      Math.cos(seconds * trembleSpeed * 0.82) *
      strain *
      config.animation.maxVerticalShake;
    const lift = this.liftPulse * config.animation.clickLift;
    const armTremble = Math.sin(seconds * trembleSpeed * 1.37) * strain * 2.8;

    this.bird
      .setPosition(config.layout.birdX + shakeX * 0.55, config.layout.birdY + shakeY + this.liftPulse * 4)
      .setDisplaySize(
        config.layout.birdWidth * (1 + breath * 0.007 + this.liftPulse * 0.006),
        config.layout.birdHeight * (1 - breath * 0.006 - this.liftPulse * 0.012),
      )
      .setAngle(breath * 0.35 + shakeX * 0.12)
      .setTint(strain > 0.65 ? 0xffc5b5 : 0xffffff);

    const armHeight = config.layout.armHeight + lift;
    const shoulderY = config.layout.shoulderY + shakeY + this.liftPulse * 2;
    this.leftArm
      .setPosition(config.layout.leftShoulderX + shakeX * 0.68, shoulderY)
      .setDisplaySize(config.layout.armWidth, armHeight)
      .setAngle(-config.layout.armBaseAngle - armTremble)
      .setTint(strain > 0.65 ? 0xffc5b5 : 0xffffff);
    this.rightArm
      .setPosition(config.layout.rightShoulderX + shakeX * 0.68, shoulderY)
      .setDisplaySize(config.layout.armWidth, armHeight)
      .setAngle(config.layout.armBaseAngle + armTremble)
      .setTint(strain > 0.65 ? 0xffc5b5 : 0xffffff);

    const barBob = Math.sin(seconds * trembleSpeed * 1.21) * strain * 3.5;
    const barAngle = Math.sin(seconds * trembleSpeed) * strain * 2.4;
    this.dumbbell
      .setPosition(
        config.layout.dumbbellX + shakeX,
        config.layout.dumbbellY - lift + shakeY * 0.55 + barBob,
      )
      .setAngle(barAngle);
    this.dumbbellGhost
      .setPosition(
        config.layout.dumbbellX + shakeX * 1.75,
        config.layout.dumbbellY - lift + shakeY + barBob - 2,
      )
      .setAngle(barAngle * 1.25)
      .setAlpha(0.04 + strain * 0.2);

    const ratio = Math.min(1, Math.max(0, this.stamina / config.stamina.max));
    const warning = Math.max(0, (0.5 - ratio) / 0.5);
    const warningPulse = 0.72 + Math.sin(seconds * 7.5) * 0.28;
    this.dangerVignette.setAlpha(warning * warningPulse * 0.72);
    this.meterFill.setAlpha(ratio < 0.28 ? 0.72 + warningPulse * 0.28 : 1);
  }

  private updatePassiveSweat(): void {
    const config = LEVEL_EIGHT_CONFIG;
    const strain = getStrainLevel(this.stamina, config.stamina.max);
    const interval =
      config.animation.sweatIdleIntervalMs +
      (config.animation.sweatStrainIntervalMs -
        config.animation.sweatIdleIntervalMs) *
        strain;
    if (this.sweatAccumulatorMs < interval) {
      return;
    }
    this.sweatAccumulatorMs = 0;
    this.spawnSweat();
  }

  private spawnSweat(): void {
    const origin = SWEAT_ORIGINS[this.sweatIndex % SWEAT_ORIGINS.length] ?? SWEAT_ORIGINS[0];
    this.sweatIndex += 1;
    this.createSweatDrop(origin.x, origin.y, origin.drift);
  }

  private spawnEffortSweat(): void {
    const config = LEVEL_EIGHT_CONFIG;
    const offset = this.sweatIndex % 2 === 0 ? -1 : 1;
    this.createSweatDrop(
      config.layout.birdX + offset * 82,
      config.layout.birdY - 292,
      offset * 16,
      620,
    );
  }

  private createSweatDrop(
    x: number,
    y: number,
    drift: number,
    durationMs: number = LEVEL_EIGHT_CONFIG.animation.sweatFallDurationMs,
  ): void {
    const config = LEVEL_EIGHT_CONFIG;
    const drop = this.add
      .image(x, y, ASSET_KEYS.sweatDrop)
      .setOrigin(0.5, 0)
      .setDisplaySize(config.layout.sweatWidth, config.layout.sweatHeight)
      .setDepth(12);
    this.tweens.add({
      targets: drop,
      x: x + drift,
      y: y + 76,
      angle: drift * 1.8,
      scaleX: 0.55,
      scaleY: 0.8,
      alpha: 0,
      duration: durationMs,
      ease: 'Quad.easeIn',
      onComplete: () => drop.destroy(),
    });
  }

  private dropDumbbell(): void {
    if (this.finished) {
      return;
    }
    this.finished = true;
    this.input.off('pointerdown', this.handlePointerDown, this);
    sound.play(SOUND_SLOTS.drop);
    this.dumbbellGhost.setVisible(false);
    this.cameras.main.shake(180, 0.006);
    this.tweens.add({
      targets: this.dumbbell,
      x: this.dumbbell.x + 105,
      y: this.dumbbell.y + 470,
      angle: this.dumbbell.angle + 96,
      alpha: 0.18,
      duration: 650,
      ease: 'Cubic.easeIn',
    });
    this.tweens.add({
      targets: this.leftArm,
      y: this.leftArm.y + 135,
      angle: -44,
      alpha: 0.55,
      duration: 430,
      ease: 'Cubic.easeIn',
    });
    this.tweens.add({
      targets: this.rightArm,
      y: this.rightArm.y + 135,
      angle: 44,
      alpha: 0.55,
      duration: 430,
      ease: 'Cubic.easeIn',
    });
    this.tweens.add({
      targets: this.bird,
      y: this.bird.y + 32,
      angle: -6,
      alpha: 0.65,
      duration: 600,
      ease: 'Cubic.easeIn',
    });
    this.time.delayedCall(650, () => {
      this.failLevel({
        title: '体力耗尽',
        message: '体力在 10 秒前耗尽，杠铃掉了下来。',
        allowSkip: false,
        allowRetry: true,
      });
    });
  }

  private refresh(): void {
    const config = LEVEL_EIGHT_CONFIG;
    const ratio = Math.min(1, Math.max(0, this.stamina / config.stamina.max));
    this.meterFill
      .setDisplaySize(Math.max(1, (config.ui.meterWidth - 8) * ratio), 18)
      .setTint(ratio > 0.6 ? 0x5eead4 : ratio > 0.3 ? 0xf6bd55 : 0xfb8a78);
    this.statusText.setText(
      `坚持 ${(Math.min(this.elapsedMs, config.durationMs) / 1_000).toFixed(1)} / ${(config.durationMs / 1_000).toFixed(0)} 秒`,
    );
    const currentDrain = getStaminaDrainPerSecond(
      this.failureCount,
      this.elapsedMs,
      config.stamina,
    );
    this.staminaText
      .setText(`体力 ${this.stamina.toFixed(0)} / ${config.stamina.max} · 流失 ${currentDrain.toFixed(0)} / 秒`)
      .setColor(ratio <= 0.3 ? '#fb8a78' : '#f4bf4f');
    this.syncGuide(ratio);
  }
  private syncGuide(ratio: number): void {
    const config = LEVEL_EIGHT_CONFIG;
    const remainingMs = Math.max(0, config.durationMs - this.elapsedMs);
    if (remainingMs <= 3_000) {
      this.guide.setText(`最后 ${Math.ceil(remainingMs / 1_000)} 秒 · 快速点击屏幕坚持住`);
      return;
    }
    if (ratio <= 0.3) {
      this.guide.setText('体力过低 · 快速点击整个画面补充体力');
      return;
    }
    this.guide.setText(`第 ${this.failureCount + 1} 次挑战 · 失败会减慢基础流失，但速度仍会随时间加快`);
  }
}

const level: LevelDefinition = {
  metadata,
  sceneClass: FitnessLevelScene,
};

export default level;
