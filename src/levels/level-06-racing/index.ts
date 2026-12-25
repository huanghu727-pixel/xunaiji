import type { LevelDefinition, LevelMetadata } from '../../game/contracts';
import { LevelScene } from '../../game/LevelScene';
import { ASSET_KEYS, prepareLevelAssets } from './assets/assetCatalog';
import { LEVEL_SIX_CONFIG } from './config';
import {
  advanceRaceProgress,
  advanceRaceSpeed,
  getFinishLineY,
} from './mechanics';

export const metadata: LevelMetadata = {
  id: 'level-06-racing',
  title: '飙车',
  order: 6,
  summary: '在倒计时结束前穿过车流抵达终点，撞车会减速但不会直接失败。',
};

const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  fontSize: '20px',
  color: '#edf6ff',
  stroke: '#07111f',
  strokeThickness: 5,
};

interface TrafficCar {
  readonly image: Phaser.GameObjects.Image;
  hit: boolean;
}

class RacingLevelScene extends LevelScene {
  private playerCar!: Phaser.GameObjects.Image;
  private finishLine!: Phaser.GameObjects.Image;
  private laneMarks: Phaser.GameObjects.Image[] = [];
  private trafficCars: TrafficCar[] = [];
  private statusText!: Phaser.GameObjects.Text;
  private countersText!: Phaser.GameObjects.Text;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private speed: number = LEVEL_SIX_CONFIG.speed.base;
  private progress = 0;
  private elapsedMs = 0;
  private lastCollisionAt = Number.NEGATIVE_INFINITY;
  private finished = false;

  public constructor() {
    super(metadata.id);
  }

  protected preloadLevel(): void {
    prepareLevelAssets(this);
  }

  protected buildLevel(): void {
    const config = LEVEL_SIX_CONFIG;
    this.speed = config.speed.base;
    this.progress = 0;
    this.elapsedMs = 0;
    this.lastCollisionAt = Number.NEGATIVE_INFINITY;
    this.trafficCars = [];
    this.laneMarks = [];
    this.finished = false;

    this.cameras.main.setBackgroundColor('#07101a');
    this.add.image(0, 0, ASSET_KEYS.background).setOrigin(0).setDisplaySize(1280, 720).setDepth(-30);
    this.add
      .image(640, 360, ASSET_KEYS.road)
      .setDisplaySize(config.road.right - config.road.left, 720)
      .setDepth(-20);

    [535, 645, 755].forEach((x) => {
      for (let index = 0; index < 9; index += 1) {
        this.laneMarks.push(
          this.add.image(x, index * 86 - 40, ASSET_KEYS.laneMark).setDisplaySize(8, 76).setDepth(-10),
        );
      }
    });
    this.finishLine = this.add
      .image(640, config.finish.startY, ASSET_KEYS.finishLine)
      .setDisplaySize(480, 58)
      .setDepth(2)
      .setVisible(false);
    this.playerCar = this.add
      .image(640, config.road.playerY, ASSET_KEYS.playerCar)
      .setDisplaySize(config.road.playerWidth, config.road.playerHeight)
      .setDepth(10);

    this.statusText = this.add.text(28, 82, '', { ...TEXT_STYLE, fontSize: '22px' }).setDepth(100);
    this.countersText = this.add
      .text(28, 124, '', { ...TEXT_STYLE, color: '#ffe1a3' })
      .setDepth(100);
    this.add
      .text(640, 665, '↑ / W 加速　　← / A 向左　　→ / D 向右', {
        ...TEXT_STYLE,
        fontSize: '18px',
        color: '#b8cbd4',
      })
      .setOrigin(0.5)
      .setDepth(100);

    const keyboard = this.input.keyboard;
    if (!keyboard) {
      throw new Error('第六关需要键盘输入。');
    }
    this.cursors = keyboard.createCursorKeys();
    keyboard.addCapture(['UP', 'LEFT', 'RIGHT', 'W', 'A', 'D']);
    this.keyA = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);

    this.time.addEvent({
      delay: config.road.trafficSpawnIntervalMs,
      loop: true,
      callback: () => this.spawnTrafficCar(),
    });
    this.refresh();
  }

  public update(_time: number, delta: number): void {
    if (this.finished) {
      return;
    }
    const config = LEVEL_SIX_CONFIG;
    const deltaSeconds = delta / 1_000;
    this.elapsedMs += delta;
    if (this.elapsedMs >= config.durationMs) {
      this.failForTimeout();
      return;
    }

    const left = this.cursors.left.isDown || this.keyA.isDown;
    const right = this.cursors.right.isDown || this.keyD.isDown;
    const horizontal = Number(right) - Number(left);
    this.playerCar.x = Phaser.Math.Clamp(
      this.playerCar.x + horizontal * 330 * deltaSeconds,
      config.road.left + config.road.playerWidth / 2,
      config.road.right - config.road.playerWidth / 2,
    );
    const accelerating = this.cursors.up.isDown || this.keyW.isDown;
    this.speed = advanceRaceSpeed(this.speed, accelerating, delta, config.speed);
    this.progress = advanceRaceProgress(this.progress, this.speed, delta);

    this.laneMarks.forEach((mark) => {
      mark.y += this.speed * 28 * deltaSeconds;
      if (mark.y > 760) {
        mark.y -= 9 * 86;
      }
    });
    this.trafficCars.forEach((car) => {
      car.image.y +=
        (config.road.trafficFallBasePxPerSecond + this.speed * config.road.trafficFallSpeedFactor) *
        deltaSeconds;
    });
    this.trafficCars = this.trafficCars.filter((car) => {
      if (car.image.y > 760) {
        car.image.destroy();
        return false;
      }
      return true;
    });
    this.checkTrafficCollisions();

    const finishY = getFinishLineY(
      this.progress / config.trackLength,
      config.finish.revealAtProgress,
      config.finish.startY,
      config.finish.endY,
    );
    this.finishLine.setVisible(finishY !== null);
    if (finishY !== null) {
      this.finishLine.setY(finishY);
    }
    this.refresh();
    if (this.progress >= config.trackLength) {
      this.finished = true;
      this.completeLevel();
    }
  }

  private spawnTrafficCar(): void {
    if (this.finished) {
      return;
    }
    const config = LEVEL_SIX_CONFIG;
    const laneXs = config.road.laneXs;
    const x = laneXs[Phaser.Math.Between(0, laneXs.length - 1)] ?? 640;
    const image = this.add
      .image(x, -100, ASSET_KEYS.trafficCar)
      .setDisplaySize(config.road.trafficWidth, config.road.trafficHeight)
      .setDepth(8);
    this.trafficCars.push({ image, hit: false });
  }

  private checkTrafficCollisions(): void {
    const config = LEVEL_SIX_CONFIG;
    if (this.time.now - this.lastCollisionAt < config.road.collisionCooldownMs) {
      return;
    }
    const playerBounds = new Phaser.Geom.Rectangle(
      this.playerCar.x - config.road.playerWidth * 0.36,
      this.playerCar.y - config.road.playerHeight * 0.38,
      config.road.playerWidth * 0.72,
      config.road.playerHeight * 0.76,
    );
    const hitCar = this.trafficCars.find((car) => {
      if (car.hit) {
        return false;
      }
      const bounds = new Phaser.Geom.Rectangle(
        car.image.x - config.road.trafficWidth * 0.36,
        car.image.y - config.road.trafficHeight * 0.38,
        config.road.trafficWidth * 0.72,
        config.road.trafficHeight * 0.76,
      );
      return Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, bounds);
    });
    if (!hitCar) {
      return;
    }
    hitCar.hit = true;
    this.lastCollisionAt = this.time.now;
    this.speed = Math.max(config.speed.base, this.speed - config.road.collisionSpeedPenalty);
    this.showCollisionFlash();
  }

  private showCollisionFlash(): void {
    const flash = this.add
      .image(this.playerCar.x, this.playerCar.y, ASSET_KEYS.collisionFlash)
      .setDisplaySize(180, 180)
      .setDepth(20)
      .setAlpha(0.9);
    this.playerCar.setTint(0xff9a7f);
    this.time.delayedCall(180, () => {
      if (this.playerCar.active) {
        this.playerCar.clearTint();
      }
    });
    this.tweens.add({
      targets: flash,
      alpha: 0,
      scaleX: 1.35,
      scaleY: 1.35,
      duration: 260,
      onComplete: () => flash.destroy(),
    });
  }

  private failForTimeout(): void {
    if (this.finished) {
      return;
    }
    this.finished = true;
    this.failLevel({
      title: '倒计时结束',
      message: `距离终点还差 ${Math.max(0, LEVEL_SIX_CONFIG.trackLength - this.progress).toFixed(0)} 个赛道单位。`,
      allowSkip: false,
      allowRetry: true,
    });
  }

  private refresh(): void {
    const config = LEVEL_SIX_CONFIG;
    this.statusText.setText(
      `倒计时 ${Math.max(0, (config.durationMs - this.elapsedMs) / 1_000).toFixed(1)} 秒 · 车速 ${this.speed.toFixed(1)}`,
    );
    this.countersText.setText(
      `赛道进度 ${Math.min(100, (this.progress / config.trackLength) * 100).toFixed(0)}%`,
    );
  }
}

const level: LevelDefinition = {
  metadata,
  sceneClass: RacingLevelScene,
};

export default level;