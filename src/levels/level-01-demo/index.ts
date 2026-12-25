import Phaser from 'phaser';
import type { LevelDefinition, LevelMetadata } from '../../game/contracts';
import { LevelScene } from '../../game/LevelScene';

export const metadata: LevelMetadata = {
  id: 'level-01-demo',
  title: '示例关卡 · 向右前进',
  order: 1,
  summary: '框架自带的演示关卡。方向键或 A/D 移动，空格 / W / ↑ 跳跃，抵达右侧终点即可过关。',
};

const PLAYER_TEXTURE = 'demo-player-texture';
const WORLD_WIDTH = 1280;
const WORLD_HEIGHT = 720;
const FLOOR_TOP = 660;
const PLAYER_SPEED = 300;
const JUMP_SPEED = 650;

interface DemoKeys {
  readonly cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  readonly a: Phaser.Input.Keyboard.Key;
  readonly d: Phaser.Input.Keyboard.Key;
  readonly w: Phaser.Input.Keyboard.Key;
}

class DemoLevelScene extends LevelScene {
  private player: Phaser.Physics.Arcade.Sprite | null = null;
  private keys: DemoKeys | null = null;
  private goalBounds: Phaser.Geom.Rectangle | null = null;

  public constructor() {
    super(metadata.id);
  }

  protected buildLevel(): void {
    this.cameras.main.setBackgroundColor('#091226');
    this.drawBackdrop();
    this.createPlayerTexture();

    const platforms = [
      this.addPlatform(304, 562, 224),
      this.addPlatform(612, 474, 212),
      this.addPlatform(900, 392, 190),
    ];

    const floor = this.add.rectangle(
      WORLD_WIDTH / 2,
      FLOOR_TOP + 30,
      WORLD_WIDTH,
      60,
      0x12243b,
    );
    floor.setStrokeStyle(2, 0x294766);
    this.physics.add.existing(floor, true);

    const player = this.physics.add.sprite(112, FLOOR_TOP - 26, PLAYER_TEXTURE);
    player.setCollideWorldBounds(true);
    player.setBounce(0);
    player.setMaxVelocity(PLAYER_SPEED, 1200);
    const body = player.body as Phaser.Physics.Arcade.Body;
    body.setSize(34, 48);
    body.setOffset(4, 4);

    this.physics.add.collider(player, floor);
    for (const platform of platforms) {
      this.physics.add.collider(player, platform);
    }

    this.drawGoal(1140);
    this.goalBounds = new Phaser.Geom.Rectangle(1104, FLOOR_TOP - 126, 72, 126);
    this.player = player;
    this.createInput();

    this.add
      .text(44, FLOOR_TOP - 132, '← → / A D 移动   空格 / W / ↑ 跳跃', {
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        fontSize: '17px',
        color: '#a9bad0',
      })
      .setOrigin(0, 0)
      .setAlpha(0.9);
  }

  public update(_time: number, _delta: number): void {
    if (!this.player || !this.keys || !this.goalBounds) {
      return;
    }

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const movingLeft = this.keys.cursors.left.isDown || this.keys.a.isDown;
    const movingRight = this.keys.cursors.right.isDown || this.keys.d.isDown;

    if (movingLeft === movingRight) {
      body.setVelocityX(0);
    } else {
      body.setVelocityX(movingLeft ? -PLAYER_SPEED : PLAYER_SPEED);
    }

    const wantsToJump =
      Phaser.Input.Keyboard.JustDown(this.keys.cursors.space) ||
      Phaser.Input.Keyboard.JustDown(this.keys.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.keys.w);
    const isOnGround = body.blocked.down || body.touching.down;

    if (wantsToJump && isOnGround) {
      body.setVelocityY(-JUMP_SPEED);
    }

    const facing = body.velocity.x < 0 ? -1 : body.velocity.x > 0 ? 1 : this.player.flipX ? -1 : 1;
    this.player.setFlipX(facing < 0);

    if (Phaser.Geom.Intersects.RectangleToRectangle(this.player.getBounds(), this.goalBounds)) {
      this.player.setVelocity(0, 0);
      this.completeLevel();
    }
  }

  protected teardownLevel(): void {
    this.player = null;
    this.keys = null;
    this.goalBounds = null;
  }

  private createInput(): void {
    const keyboard = this.input.keyboard;
    if (!keyboard) {
      throw new Error('键盘输入不可用，无法启动示例关卡。');
    }

    this.keys = {
      cursors: keyboard.createCursorKeys(),
      a: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      w: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
    };
  }

  private addPlatform(
    x: number,
    topY: number,
    width: number,
  ): Phaser.GameObjects.Rectangle {
    const height = 24;
    const platform = this.add.rectangle(x, topY + height / 2, width, height, 0x1b3655);
    platform.setStrokeStyle(2, 0x4ecdc4, 0.8);
    this.physics.add.existing(platform, true);
    return platform;
  }

  private createPlayerTexture(): void {
    if (this.textures.exists(PLAYER_TEXTURE)) {
      return;
    }

    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(0x000000, 0.28);
    graphics.fillRoundedRect(3, 5, 42, 48, 12);
    graphics.fillStyle(0xffc857, 1);
    graphics.fillRoundedRect(0, 0, 42, 50, 12);
    graphics.fillStyle(0xfff3c4, 1);
    graphics.fillRoundedRect(5, 5, 32, 16, 8);
    graphics.fillStyle(0x162338, 1);
    graphics.fillCircle(14, 27, 3);
    graphics.fillCircle(28, 27, 3);
    graphics.fillStyle(0xef6f6c, 1);
    graphics.fillRoundedRect(15, 36, 12, 4, 2);
    graphics.generateTexture(PLAYER_TEXTURE, 48, 56);
    graphics.destroy();
  }

  private drawBackdrop(): void {
    this.add.rectangle(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 0x091226);
    this.add.circle(1030, 132, 62, 0xbfe8ff, 0.08);
    this.add.circle(1030, 132, 40, 0xd7f3ff, 0.88);
    this.add.circle(1050, 118, 38, 0x091226, 0.92);

    for (let index = 0; index < 44; index += 1) {
      const x = (index * 197 + 83) % WORLD_WIDTH;
      const y = (index * index * 17 + 41) % 500;
      const radius = index % 5 === 0 ? 1.8 : 1;
      this.add.circle(x, y, radius, 0xc9e6ff, index % 3 === 0 ? 0.7 : 0.38);
    }

    this.add.ellipse(210, 690, 760, 360, 0x102c44, 0.9);
    this.add.ellipse(1010, 705, 880, 350, 0x0f334c, 0.86);
    this.add.ellipse(610, 720, 820, 250, 0x123b52, 0.72);

    this.add.rectangle(WORLD_WIDTH / 2, FLOOR_TOP - 2, WORLD_WIDTH, 4, 0x5eead4, 0.38);
    for (let x = 80; x < WORLD_WIDTH; x += 160) {
      this.add.rectangle(x, FLOOR_TOP + 30, 2, 60, 0x2b4a66, 0.38);
    }
  }

  private drawGoal(x: number): void {
    this.add.circle(x, FLOOR_TOP - 58, 56, 0x5eead4, 0.08);
    this.add.circle(x, FLOOR_TOP - 58, 38, 0xfbbf24, 0.09);
    this.add.rectangle(x, FLOOR_TOP - 54, 7, 108, 0xddeaf7);
    this.add.circle(x, FLOOR_TOP - 108, 7, 0xffe7a3);

    const flag = this.add.graphics();
    flag.fillStyle(0xfbbf24, 1);
    flag.fillTriangle(x + 4, FLOOR_TOP - 106, x + 4, FLOOR_TOP - 66, x + 68, FLOOR_TOP - 86);
    flag.lineStyle(2, 0xfff0b8, 0.9);
    flag.strokeTriangle(x + 4, FLOOR_TOP - 106, x + 4, FLOOR_TOP - 66, x + 68, FLOOR_TOP - 86);

    this.add
      .text(x, FLOOR_TOP - 150, '终点', {
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#ffe7a3',
      })
      .setOrigin(0.5);
  }
}

const level: LevelDefinition = {
  metadata,
  sceneClass: DemoLevelScene,
};

export default level;
