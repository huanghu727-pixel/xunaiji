import type { LevelDefinition, LevelMetadata } from '../../game/contracts';
import { LevelGuide } from '../../game/LevelGuide';
import { LevelScene } from '../../game/LevelScene';
import { sound } from '../../shared/audio/soundEngine';
import {
  ASSET_KEYS,
  getRaycastWallFrame,
  prepareLevelAssets,
  prepareRaycastWallFrames,
} from './assets/assetCatalog';
import { LEVEL_SOUNDS, SOUND_SLOTS } from './assets/soundSlots';
import { HAUNTED_MAP, LEVEL_SEVEN_CONFIG } from './config';
import {
  drainCourage,
  getDistance,
  getAngleFromDrag,
  getGhostPosition,
  getWallTextureU,
  isWall,
  type Point,
} from './mechanics';

export const metadata: LevelMetadata = {
  id: 'level-07-haunted-house',
  title: '鬼屋探险',
  order: 7,
  summary: '以第一视角穿过鬼屋迷宫，在勇气耗尽前避开幽灵并找到出口。',
};

const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  fontSize: '20px',
  color: '#edf6ff',
  stroke: '#07111f',
  strokeThickness: 5,
};

interface RayHit {
  readonly distance: number;
  readonly cellX: number;
  readonly cellY: number;
  readonly side: 0 | 1;
  readonly textureU: number;
}

class HauntedHouseLevelScene extends LevelScene {
  private player: Point = {
    x: LEVEL_SEVEN_CONFIG.player.startX,
    y: LEVEL_SEVEN_CONFIG.player.startY,
  };
  private angle: number = LEVEL_SEVEN_CONFIG.player.startAngle;
  private courage: number = LEVEL_SEVEN_CONFIG.courage.max;
  private elapsedMs = 0;
  private wallSlices: Phaser.GameObjects.Image[] = [];
  private ghostImages: Phaser.GameObjects.Image[] = [];
  private ghostPositions: Point[] = [];
  private dragStartX: number | null = null;
  private dragStartAngle: number = 0;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private courageText!: Phaser.GameObjects.Text;
  private directionText!: Phaser.GameObjects.Text;
  private guide!: LevelGuide;
  private dangerVignette!: Phaser.GameObjects.Image;
  private lastGhostHitAt = Number.NEGATIVE_INFINITY;
  private finished = false;
  private stepDistance = 0;
  private stepCount = 0;

  public constructor() {
    super(metadata.id);
  }

  protected preloadLevel(): void {
    prepareLevelAssets(this);
    sound.register(LEVEL_SOUNDS);
  }

  protected buildLevel(): void {
    const config = LEVEL_SEVEN_CONFIG;
    this.player = { x: config.player.startX, y: config.player.startY };
    this.angle = config.player.startAngle;
    this.courage = config.courage.max;
    this.elapsedMs = 0;
    this.lastGhostHitAt = Number.NEGATIVE_INFINITY;
    this.wallSlices = [];
    this.ghostImages = [];
    this.ghostPositions = [];
    this.dragStartX = null;
    this.dragStartAngle = 0;
    this.finished = false;
    this.stepDistance = 0;
    this.stepCount = 0;

    prepareRaycastWallFrames(this, ASSET_KEYS.wallSlice, config.view.rayCount);
    prepareRaycastWallFrames(this, ASSET_KEYS.exitWall, config.view.rayCount);

    this.cameras.main.setBackgroundColor('#100d18');
    this.add
      .image(0, 0, ASSET_KEYS.ceiling)
      .setOrigin(0)
      .setDisplaySize(1280, 360)
      .setDepth(-30);
    this.add
      .image(0, 360, ASSET_KEYS.floor)
      .setOrigin(0)
      .setDisplaySize(1280, 360)
      .setDepth(-30);

    const rayWidth = config.view.canvasWidth / config.view.rayCount;
    for (let index = 0; index < config.view.rayCount; index += 1) {
      this.wallSlices.push(
        this.add
          .image(index * rayWidth + rayWidth / 2, 360, ASSET_KEYS.wallSlice)
          .setDisplaySize(Math.ceil(rayWidth) + 1, 720)
          .setDepth(10),
      );
    }
    config.ghosts.forEach(() => {
      this.ghostImages.push(
        this.add.image(640, 360, ASSET_KEYS.ghost).setDisplaySize(140, 180).setDepth(30),
      );
    });
    this.ghostPositions = config.ghosts.map((ghost) => getGhostPosition(ghost, 0));
    this.dangerVignette = this.add
      .image(0, 0, ASSET_KEYS.dangerVignette)
      .setOrigin(0)
      .setDisplaySize(1280, 720)
      .setAlpha(0)
      .setDepth(80);
    this.courageText = this.add
      .text(config.ui.panelX, config.ui.panelY, '', {
        ...TEXT_STYLE,
        fontSize: '22px',
      })
      .setDepth(100);
    this.directionText = this.add
      .text(config.ui.panelX, config.ui.panelY + 42, '', {
        ...TEXT_STYLE,
        color: '#ffe1a3',
      })
      .setDepth(100);
    this.guide = new LevelGuide(this);

    const keyboard = this.input.keyboard;
    if (!keyboard) {
      throw new Error('第七关需要键盘输入。');
    }
    this.cursors = keyboard.createCursorKeys();
    keyboard.addCapture(['UP', 'LEFT', 'RIGHT', 'W', 'A', 'D']);
    this.keyA = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerup', this.handlePointerUp, this);
    this.input.on('gameout', this.handlePointerUp, this);
    this.renderView(0);
    this.refreshHud();
    sound.startLoop(SOUND_SLOTS.ambience);
    sound.startLoop(SOUND_SLOTS.heartbeat, { volume: 0 });
  }

  public update(_time: number, delta: number): void {
    if (this.finished) {
      return;
    }
    const config = LEVEL_SEVEN_CONFIG;
    const deltaSeconds = delta / 1_000;
    this.elapsedMs += delta;

    const keyboardTurn = Number(this.cursors.right.isDown || this.keyD.isDown) -
      Number(this.cursors.left.isDown || this.keyA.isDown);
    this.angle += keyboardTurn * config.player.turnSpeedRadiansPerSecond * deltaSeconds;

    const previousX = this.player.x;
    const previousY = this.player.y;
    if (this.cursors.up.isDown || this.keyW.isDown) {
      const move = config.player.moveSpeed * deltaSeconds;
      const nextX = this.player.x + Math.cos(this.angle) * move;
      const nextY = this.player.y + Math.sin(this.angle) * move;
      const radius = config.player.collisionRadius;
      if (!isWall(HAUNTED_MAP, nextX + Math.sign(Math.cos(this.angle)) * radius, this.player.y)) {
        this.player = { x: nextX, y: this.player.y };
      }
      if (!isWall(HAUNTED_MAP, this.player.x, nextY + Math.sign(Math.sin(this.angle)) * radius)) {
        this.player = { x: this.player.x, y: nextY };
      }
    }

    // 每走出一段距离响一次脚步，左右脚音高略有交替。
    this.stepDistance += Math.hypot(
      this.player.x - previousX,
      this.player.y - previousY,
    );
    if (this.stepDistance >= 0.55) {
      this.stepDistance = 0;
      this.stepCount += 1;
      sound.play(SOUND_SLOTS.step, { rate: this.stepCount % 2 === 0 ? 1 : 0.88 });
    }

    this.ghostPositions = config.ghosts.map((ghost) => getGhostPosition(ghost, this.elapsedMs / 1_000));
    // 幽灵越近，心跳越响越快。
    const closestGhost = Math.min(
      99,
      ...this.ghostPositions.map((ghost) => getDistance(this.player, ghost)),
    );
    const dread = Phaser.Math.Clamp((3 - closestGhost) / 2.2, 0, 1);
    sound.setLoop(SOUND_SLOTS.heartbeat, { volume: dread, rate: 0.9 + dread * 0.7 });
    this.courage = drainCourage(this.courage, config.courage.drainPerSecond * deltaSeconds);
    this.handleGhostCollisions();
    this.renderView(this.elapsedMs);
    this.refreshHud();

    if (getDistance(this.player, config.exit) <= config.exit.triggerRadius) {
      this.finished = true;
      this.completeLevel();
      return;
    }
    if (this.courage <= 0) {
      this.finished = true;
      this.failLevel({
        title: '勇气耗尽',
        message: '幽灵和黑暗一起耗尽了勇气，没能走到出口。',
        allowSkip: false,
        allowRetry: true,
      });
    }
  }

  protected teardownLevel(): void {
    this.input.off('pointerdown', this.handlePointerDown, this);
    this.input.off('pointermove', this.handlePointerMove, this);
    this.input.off('pointerup', this.handlePointerUp, this);
    this.input.off('gameout', this.handlePointerUp, this);
    sound.stopLoop(SOUND_SLOTS.ambience);
    sound.stopLoop(SOUND_SLOTS.heartbeat);
  }

  private readonly handlePointerDown = (pointer: Phaser.Input.Pointer): void => {
    if (this.finished) {
      return;
    }
    this.dragStartX = pointer.x;
    this.dragStartAngle = this.angle;
  };

  private readonly handlePointerMove = (pointer: Phaser.Input.Pointer): void => {
    if (!pointer.isDown || this.dragStartX === null || this.finished) {
      return;
    }
    this.angle = getAngleFromDrag(
      this.dragStartAngle,
      this.dragStartX,
      pointer.x,
      LEVEL_SEVEN_CONFIG.player.mouseTurnRadiansPerPixel,
    );
  };

  private readonly handlePointerUp = (): void => {
    this.dragStartX = null;
  };

  private handleGhostCollisions(): void {
    const config = LEVEL_SEVEN_CONFIG;
    if (this.time.now - this.lastGhostHitAt < config.courage.collisionCooldownMs) {
      return;
    }
    const hit = this.ghostPositions.some((ghost) => getDistance(this.player, ghost) < 0.4);
    if (!hit) {
      return;
    }
    this.lastGhostHitAt = this.time.now;
    this.courage = drainCourage(this.courage, config.courage.ghostDamage);
    sound.play(SOUND_SLOTS.ghostHit);
    this.dangerVignette.setAlpha(0.85);
    this.time.delayedCall(220, () => {
      if (this.dangerVignette.active) {
        this.refreshDangerVignette();
      }
    });
  }

  private renderView(_elapsedMs: number): void {
    const config = LEVEL_SEVEN_CONFIG;
    const rayWidth = config.view.canvasWidth / config.view.rayCount;
    for (let index = 0; index < config.view.rayCount; index += 1) {
      const rayAngle =
        this.angle - config.view.fov / 2 + (index / config.view.rayCount) * config.view.fov;
      const hit = this.castRay(rayAngle);
      const slice = this.wallSlices[index];
      if (!slice) {
        continue;
      }
      const lineHeight = Math.min(720, 720 / Math.max(0.05, hit.distance));
      const isExitWall =
        hit.cellX === config.exit.wallCellX && hit.cellY === config.exit.wallCellY;
      const textureKey = isExitWall ? ASSET_KEYS.exitWall : ASSET_KEYS.wallSlice;
      const frameIndex = Math.min(
        config.view.rayCount - 1,
        Math.floor(hit.textureU * config.view.rayCount),
      );
      slice
        .setTexture(textureKey, getRaycastWallFrame(frameIndex))
        .setDisplaySize(Math.ceil(rayWidth) + 1, lineHeight)
        .setPosition(index * rayWidth + rayWidth / 2, 360)
        .setVisible(true);
      if (!isExitWall) {
        const brightness = Math.max(65, Math.round(210 - hit.distance * 18));
        const tint = (brightness << 16) | (brightness << 8) | brightness;
        slice.setTint(hit.side === 1 ? tint : (tint & 0xfefefe));
      } else {
        slice.clearTint();
      }
    }

    const projected = config.ghosts
      .map((ghost, index) => ({
        ghost,
        imageIndex: index,
        position: this.ghostPositions[index] ?? getGhostPosition(ghost, 0),
        distance: getDistance(this.player, this.ghostPositions[index] ?? getGhostPosition(ghost, 0)),
      }))
      .sort((left, right) => right.distance - left.distance);

    projected.forEach(({ position, distance, imageIndex }) => {
      const image = this.ghostImages[imageIndex];
      if (!image) {
        return;
      }
      const relative = normalizeAngle(Math.atan2(position.y - this.player.y, position.x - this.player.x) - this.angle);
      const visible = Math.abs(relative) < config.view.fov / 2 && this.hasLineOfSight(position, distance);
      image.setVisible(visible);
      if (!visible) {
        return;
      }
      const screenX = 640 + Math.tan(relative) * (640 / Math.tan(config.view.fov / 2));
      const height = Math.min(500, 380 / Math.max(0.35, distance));
      image
        .setPosition(screenX, 350 + 70 / Math.max(0.8, distance))
        .setDisplaySize(height * 0.9, height)
        .setAlpha(Math.max(0.28, 0.92 - distance * 0.08))
        .setDepth(30 + 10 / Math.max(0.5, distance));
    });
  }

  private castRay(rayAngle: number): RayHit {
    const rayDirX = Math.cos(rayAngle);
    const rayDirY = Math.sin(rayAngle);
    let mapX = Math.floor(this.player.x);
    let mapY = Math.floor(this.player.y);
    const deltaDistX = Math.abs(1 / (rayDirX || 0.000001));
    const deltaDistY = Math.abs(1 / (rayDirY || 0.000001));
    const stepX = rayDirX < 0 ? -1 : 1;
    const stepY = rayDirY < 0 ? -1 : 1;
    let sideDistX = rayDirX < 0
      ? (this.player.x - mapX) * deltaDistX
      : (mapX + 1 - this.player.x) * deltaDistX;
    let sideDistY = rayDirY < 0
      ? (this.player.y - mapY) * deltaDistY
      : (mapY + 1 - this.player.y) * deltaDistY;
    let side: 0 | 1 = 0;

    for (let step = 0; step < 64; step += 1) {
      if (sideDistX < sideDistY) {
        sideDistX += deltaDistX;
        mapX += stepX;
        side = 0;
      } else {
        sideDistY += deltaDistY;
        mapY += stepY;
        side = 1;
      }
      if (isWall(HAUNTED_MAP, mapX + 0.01, mapY + 0.01)) {
        break;
      }
    }

    const distance = Math.max(
      0.05,
      side === 0 ? sideDistX - deltaDistX : sideDistY - deltaDistY,
    );
    return {
      distance,
      cellX: mapX,
      cellY: mapY,
      side,
      textureU: getWallTextureU(this.player, rayDirX, rayDirY, distance, side),
    };
  }

  private hasLineOfSight(target: Point, targetDistance: number): boolean {
    const angle = Math.atan2(target.y - this.player.y, target.x - this.player.x);
    return this.castRay(angle).distance >= targetDistance - 0.2;
  }

  private refreshHud(): void {
    this.courageText.setText(`勇气 ${this.courage.toFixed(0)} / ${LEVEL_SEVEN_CONFIG.courage.max}`);
    this.directionText.setText(`方向 ${this.getDirectionLabel()}`);
    const closestGhost = Math.min(
      99,
      ...this.ghostPositions.map((ghost) => getDistance(this.player, ghost)),
    );
    this.guide.setText(this.getGuideText(closestGhost));
    this.refreshDangerVignette();
  }

  private refreshDangerVignette(flash = false): void {
    const lowCourage = Math.max(0, (35 - this.courage) / 35);
    this.dangerVignette.setAlpha(flash ? 0.85 : lowCourage * 0.55);
  }

  private getDirectionLabel(): string {
    const normalized = ((this.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (normalized < Math.PI / 4 || normalized >= (Math.PI * 7) / 4) return '东';
    if (normalized < (Math.PI * 3) / 4) return '南';
    if (normalized < (Math.PI * 5) / 4) return '西';
    return '北';
  }
  private getGuideText(closestGhost: number): string {
    if (closestGhost < 1.8) {
      return '幽灵就在附近 · 立即转向躲避';
    }
    if (this.courage <= 35) {
      return '勇气偏低 · 尽快前往发光出口';
    }
    if (this.elapsedMs < 3_500) {
      return '按住鼠标左右拖动转向 · 按 W / ↑ 前进';
    }
    return '幽灵靠近会扣除勇气 · 观察方向寻找发光出口';
  }
}

function normalizeAngle(angle: number): number {
  let value = angle;
  while (value > Math.PI) value -= Math.PI * 2;
  while (value < -Math.PI) value += Math.PI * 2;
  return value;
}

const level: LevelDefinition = {
  metadata,
  sceneClass: HauntedHouseLevelScene,
};

export default level;
