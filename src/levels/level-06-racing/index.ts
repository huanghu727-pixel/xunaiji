import type { LevelDefinition, LevelMetadata } from '../../game/contracts';
import { LevelGuide } from '../../game/LevelGuide';
import { LevelScene } from '../../game/LevelScene';
import { sound } from '../../shared/audio/soundEngine';
import { ASSET_KEYS, prepareLevelAssets } from './assets/assetCatalog';
import { LEVEL_SOUNDS, SOUND_SLOTS } from './assets/soundSlots';
import { LEVEL_SIX_CONFIG } from './config';
import {
  advanceRaceProgress,
  advanceRaceSpeed,
  getFinishLineY,
  getRacePaceMultiplier,
  getTrafficSpawnInterval,
} from './mechanics';

export const metadata: LevelMetadata = {
  id: 'level-06-racing',
  title: '飙车',
  order: 6,
  summary: '持续加速、转向超车并抵达终点，撞到其他车辆会立即失败。',
};

const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  fontSize: '20px',
  color: '#fff0c7',
  stroke: '#241913',
  strokeThickness: 3,
};

interface TrafficCar {
  readonly image: Phaser.GameObjects.Image;
  readonly laneOffset: number;
}

interface LaneMark {
  readonly image: Phaser.GameObjects.Image;
  readonly laneOffset: number;
}

class RacingLevelScene extends LevelScene {
  private playerCar!: Phaser.GameObjects.Image;
  private finishLine!: Phaser.GameObjects.Image;
  private laneMarks: LaneMark[] = [];
  private trafficCars: TrafficCar[] = [];
  private statusText!: Phaser.GameObjects.Text;
  private countersText!: Phaser.GameObjects.Text;
  private guide!: LevelGuide;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private speed: number = LEVEL_SIX_CONFIG.speed.base;
  private progress = 0;
  private elapsedMs = 0;
  private overtakes = 0;
  private steerAngle = 0;
  private trafficSpawnAccumulatorMs = 0;
  private nextTrafficLane = 0;
  private finished = false;

  public constructor() {
    super(metadata.id);
  }

  protected preloadLevel(): void {
    prepareLevelAssets(this);
    sound.register(LEVEL_SOUNDS);
  }

  protected buildLevel(): void {
    const config = LEVEL_SIX_CONFIG;
    this.speed = config.speed.base;
    this.progress = 0;
    this.elapsedMs = 0;
    this.overtakes = 0;
    this.steerAngle = 0;
    this.trafficSpawnAccumulatorMs = 0;
    this.nextTrafficLane = 0;
    this.trafficCars = [];
    this.laneMarks = [];
    this.finished = false;

    this.cameras.main.setBackgroundColor('#e88448');
    this.add
      .image(0, 0, ASSET_KEYS.background)
      .setOrigin(0)
      .setDisplaySize(1280, 720)
      .setDepth(-30);
    for (let index = 0; index < 61; index += 1) {
      this.add
        .image(640, index * 12 + 6, ASSET_KEYS.roadSegment)
        .setDisplaySize(config.road.right - config.road.left + 18, 15)
        .setDepth(-20);
    }
    this.add
      .image(0, 0, ASSET_KEYS.banner)
      .setOrigin(0)
      .setDisplaySize(1280, 200)
      .setDepth(-15);

    [-105, -5, 105].forEach((laneOffset) => {
      for (let index = 0; index < 9; index += 1) {
        this.laneMarks.push({
          image: this.add
            .image(640 + laneOffset, index * 86 - 40, ASSET_KEYS.laneMark)
            .setDisplaySize(8, 76)
            .setDepth(-10),
          laneOffset,
        });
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

    this.statusText = this.add
      .text(28, 82, '', { ...TEXT_STYLE, fontSize: '22px' })
      .setDepth(100);
    this.countersText = this.add
      .text(28, 124, '', { ...TEXT_STYLE, color: '#ffe1a3' })
      .setDepth(100);
    this.guide = new LevelGuide(this);

    const keyboard = this.input.keyboard;
    if (!keyboard) {
      throw new Error('第六关需要键盘输入。');
    }
    this.cursors = keyboard.createCursorKeys();
    keyboard.addCapture(['UP', 'LEFT', 'RIGHT', 'W', 'A', 'D']);
    this.keyA = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);

    this.refresh();
    sound.startLoop(SOUND_SLOTS.bgm);
    sound.startLoop(SOUND_SLOTS.engine, { volume: 0.5, rate: 0.75 });
  }

  public update(_time: number, delta: number): void {
    if (this.finished) {
      return;
    }
    const config = LEVEL_SIX_CONFIG;
    const deltaSeconds = delta / 1_000;
    this.elapsedMs += delta;

    const left = this.cursors.left.isDown || this.keyA.isDown;
    const right = this.cursors.right.isDown || this.keyD.isDown;
    const steering = Number(right) - Number(left);
    const speedRatio = Phaser.Math.Clamp(
      (this.speed - config.speed.minimum) /
        Math.max(0.01, config.speed.max - config.speed.minimum),
      0,
      1,
    );
    const steerTarget =
      steering * config.road.maxSteerAngleDegrees * (0.42 + speedRatio * 0.58);
    this.steerAngle = Phaser.Math.Linear(
      this.steerAngle,
      steerTarget,
      Phaser.Math.Clamp(deltaSeconds * config.road.steeringResponse, 0, 1),
    );
    this.playerCar.setAngle(this.steerAngle);
    if (steering !== 0) {
      this.playerCar.x = Phaser.Math.Clamp(
        this.playerCar.x +
          steering *
            config.road.steeringSpeedPxPerSecond *
            (0.45 + speedRatio * 0.55) *
            deltaSeconds,
        config.road.left + config.road.playerWidth / 2,
        config.road.right - config.road.playerWidth / 2,
      );
    }

    const accelerating = this.cursors.up.isDown || this.keyW.isDown;
    this.speed = advanceRaceSpeed(this.speed, accelerating, delta, config.speed);
    // 车速越高，引擎音调越高、音量越大。
    sound.setLoop(SOUND_SLOTS.engine, {
      volume: 0.55 + speedRatio * 0.45,
      rate: 0.75 + speedRatio * 0.85,
    });
    this.progress = advanceRaceProgress(this.progress, this.speed, delta);

    this.laneMarks.forEach((mark) => {
      mark.image.y += this.speed * 28 * deltaSeconds;
      if (mark.image.y > 760) {
        mark.image.y -= 9 * 86;
      }
    });

    const pace = getRacePaceMultiplier(
      this.elapsedMs,
      config.road.trafficPaceIncreasePerSecond,
    );
    this.trafficCars.forEach((car) => {
      car.image.y +=
        (config.road.trafficFallBasePxPerSecond + this.speed * config.road.trafficFallSpeedFactor) *
        pace *
        deltaSeconds;
    });
    this.trafficCars = this.trafficCars.filter((car) => {
      if (car.image.y > 760) {
        this.overtakes += 1;
        car.image.destroy();
        return false;
      }
      return true;
    });

    this.trafficSpawnAccumulatorMs += delta;
    const spawnInterval = getTrafficSpawnInterval(
      config.road.trafficSpawnIntervalMs,
      config.road.minimumTrafficSpawnIntervalMs,
      config.road.trafficSpawnDecreasePerSecond,
      this.elapsedMs,
    );
    if (this.trafficSpawnAccumulatorMs >= spawnInterval) {
      this.trafficSpawnAccumulatorMs -= spawnInterval;
      this.spawnTrafficCar();
    }

    this.checkTrafficCollisions();
    if (this.finished) {
      return;
    }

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
    const laneX = laneXs[this.nextTrafficLane % laneXs.length] ?? 640;
    this.nextTrafficLane += 1;
    const laneOffset = laneX - 640;
    const image = this.add
      .image(laneX, -100, ASSET_KEYS.trafficCar)
      .setDisplaySize(config.road.trafficWidth, config.road.trafficHeight)
      .setDepth(8);
    this.trafficCars.push({ image, laneOffset });
  }

  private checkTrafficCollisions(): void {
    const config = LEVEL_SIX_CONFIG;
    const playerBounds = new Phaser.Geom.Rectangle(
      this.playerCar.x - config.road.playerWidth * 0.36,
      this.playerCar.y - config.road.playerHeight * 0.38,
      config.road.playerWidth * 0.72,
      config.road.playerHeight * 0.76,
    );
    const hit = this.trafficCars.some((car) => {
      const bounds = new Phaser.Geom.Rectangle(
        car.image.x - config.road.trafficWidth * 0.36,
        car.image.y - config.road.trafficHeight * 0.38,
        config.road.trafficWidth * 0.72,
        config.road.trafficHeight * 0.76,
      );
      return Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, bounds);
    });
    if (hit) {
      this.finished = true;
      sound.play(SOUND_SLOTS.crash);
      this.failLevel({
        title: '发生碰撞',
        message: '撞上了其他车辆，本关挑战失败。',
        allowSkip: false,
        allowRetry: true,
      });
    }
  }

  protected teardownLevel(): void {
    sound.stopLoop(SOUND_SLOTS.bgm);
    sound.stopLoop(SOUND_SLOTS.engine);
  }

  private refresh(): void {
    const config = LEVEL_SIX_CONFIG;
    const pace = getRacePaceMultiplier(
      this.elapsedMs,
      config.road.trafficPaceIncreasePerSecond,
    );
    this.statusText.setText(
      `用时 ${(this.elapsedMs / 1_000).toFixed(1)} 秒 · 车速 ${this.speed.toFixed(1)}`,
    );
    this.countersText.setText(
      `赛程 ${Math.min(100, (this.progress / config.trackLength) * 100).toFixed(0)}% · 超车 ${this.overtakes} 次 · 节奏 ${pace.toFixed(2)}x`,
    );
    this.syncGuide(pace);
  }
  private syncGuide(pace: number): void {
    const config = LEVEL_SIX_CONFIG;
    const trafficAhead = this.trafficCars.some((car) =>
      car.image.y > config.road.playerY - 230 &&
      car.image.y < config.road.playerY + 40 &&
      Math.abs(car.image.x - this.playerCar.x) <
        (config.road.playerWidth + config.road.trafficWidth) / 2 + 12,
    );

    if (this.progress / config.trackLength >= config.finish.revealAtProgress) {
      this.guide.setText('终点已经出现 · 保持速度冲向终点');
      return;
    }
    if (trafficAhead) {
      this.guide.setText('前方车辆逼近 · 立即向左或向右变道');
      return;
    }
    if (this.elapsedMs < 2_500) {
      this.guide.setText('按住 ↑ / W 加速 · 使用 ← / A 与 → / D 左右变道');
      return;
    }
    if (pace >= 1.3) {
      this.guide.setText('车流正在加速 · 提前变道并持续超车');
      return;
    }
    this.guide.setText('持续加速并避开车辆 · 撞车会立即失败');
  }
}

const level: LevelDefinition = {
  metadata,
  sceneClass: RacingLevelScene,
};

export default level;
