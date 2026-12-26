import type { LevelDefinition, LevelMetadata } from '../../game/contracts';
import { LevelScene } from '../../game/LevelScene';
import { sound } from '../../shared/audio/soundEngine';
import { ASSET_KEYS, prepareLevelAssets } from './assets/assetCatalog';
import { LEVEL_SOUNDS, SOUND_SLOTS } from './assets/soundSlots';
import { LEVEL_ONE_CONFIG } from './config';
import {
  advanceJumpPractice,
  getJumpLevelFailureAction,
  getJumpGuideStep,
  type JumpGuideStep,
} from './mechanics';

export const metadata: LevelMetadata = {
  id: 'level-01-jump',
  title: '跳跃',
  order: 1,
  summary: '反复练习跳跃，却永远越不过面前的高障碍。',
  skipAfterFailure: true,
};

const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  fontSize: '17px',
  color: '#241b15',
  stroke: '#f5efe1',
  strokeThickness: 2,
  lineSpacing: 8,
};

class JumpLevelScene extends LevelScene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private highObstacleCollider!: Phaser.GameObjects.Rectangle;
  private heightText!: Phaser.GameObjects.Text;
  private pressesText!: Phaser.GameObjects.Text;
  private scarText!: Phaser.GameObjects.Text;
  private jumpBarFill!: Phaser.GameObjects.Rectangle;
  private scarIcons: Phaser.GameObjects.Image[] = [];
  private guideDetailText!: Phaser.GameObjects.Text;
  private guideStep: JumpGuideStep = 'move';
  private guideOverrideUntil = 0;
  private jumpHeightUnits: number = LEVEL_ONE_CONFIG.jumpPractice.initialHeightUnits;
  private practicePresses = 0;
  private scars = 0;
  private highObstacleContactActive = false;
  private movementLockedUntil = 0;
  private nextDamageAllowedAt = 0;
  private failureQueued = false;
  private wasGrounded = true;
  private fallSpeed = 0;

  public constructor() {
    super(metadata.id);
  }

  protected preloadLevel(): void {
    prepareLevelAssets(this);
    sound.register(LEVEL_SOUNDS);
  }

  protected buildLevel(): void {
    // Phaser 会复用场景实例；重试/重新开始时必须主动重置本关的玩法状态。
    this.jumpHeightUnits = LEVEL_ONE_CONFIG.jumpPractice.initialHeightUnits;
    this.practicePresses = 0;
    this.scars = 0;
    this.highObstacleContactActive = false;
    this.movementLockedUntil = 0;
    this.nextDamageAllowedAt = 0;
    this.failureQueued = false;
    this.guideStep = 'move';
    this.guideOverrideUntil = 0;
    this.scarIcons = [];
    this.wasGrounded = true;
    this.fallSpeed = 0;

    const config = LEVEL_ONE_CONFIG;
    const worldWidth = config.worldWidth;
    const worldHeight = config.worldHeight;
    const groundSurfaceY = config.ground.surfaceY;
    const unitPx = config.logicalUnitPx;
    const lowHeight = config.lowObstacle.heightUnits * unitPx;
    const highHeight = config.highObstacle.heightUnits * unitPx;

    this.cameras.main.setBackgroundColor('#faf8ef');
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight);

    this.add
      .image(0, 0, ASSET_KEYS.background)
      .setOrigin(0)
      .setDisplaySize(worldWidth, worldHeight)
      .setDepth(-20);
    this.add
      .image(0, groundSurfaceY, ASSET_KEYS.ground)
      .setOrigin(0)
      .setDisplaySize(worldWidth, config.ground.visualHeightPx)
      .setDepth(-10);

    this.add
      .image(config.lowObstacle.x, groundSurfaceY, ASSET_KEYS.lowObstacle)
      .setOrigin(0.5, 1)
      .setDisplaySize(config.lowObstacle.width, lowHeight)
      .setDepth(2);
    this.add
      .image(config.highObstacle.x, groundSurfaceY, ASSET_KEYS.highObstacle)
      .setOrigin(0.5, 1)
      .setDisplaySize(config.highObstacle.width, highHeight)
      .setDepth(2);
    this.add
      .image(config.goal.x, groundSurfaceY, ASSET_KEYS.goalFlag)
      .setOrigin(0.5, 1)
      .setDisplaySize(config.goal.displayWidth, config.goal.displayHeight)
      .setDepth(1);

    const groundCollider = this.addStaticRect(
      worldWidth / 2,
      groundSurfaceY + config.ground.visualHeightPx / 2,
      worldWidth,
      config.ground.visualHeightPx,
    );
    const lowObstacleCollider = this.addStaticRect(
      config.lowObstacle.x,
      groundSurfaceY - lowHeight / 2,
      config.lowObstacle.width,
      lowHeight,
    );
    this.highObstacleCollider = this.addStaticRect(
      config.highObstacle.x,
      groundSurfaceY - highHeight / 2,
      config.highObstacle.width,
      highHeight,
    );

    const playerY = groundSurfaceY - config.player.displayHeight / 2;
    this.player = this.physics.add.sprite(config.player.startX, playerY, ASSET_KEYS.player);
    this.player.setDepth(5);
    this.player.setDisplaySize(config.player.displayWidth, config.player.displayHeight);
    this.player.setCollideWorldBounds(true);
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    playerBody.setSize(config.player.bodyWidth, config.player.bodyHeight, false);
    playerBody.setOffset(
      (config.player.displayWidth - config.player.bodyWidth) / 2,
      config.player.displayHeight - config.player.bodyHeight,
    );
    playerBody.setMaxVelocity(config.player.moveSpeed, 1_200);

    const goalZone = this.add
      .zone(
        config.goal.x,
        groundSurfaceY - config.goal.triggerHeight / 2,
        config.goal.triggerWidth,
        config.goal.triggerHeight,
      )
      .setOrigin(0.5);
    this.physics.add.existing(goalZone, true);

    this.physics.add.collider(this.player, groundCollider);
    // 矮障碍只阻挡侧面，不能被踩在脚下形成额外起跳高度。
    const lowObstacleBody = lowObstacleCollider.body as Phaser.Physics.Arcade.StaticBody;
    this.physics.add.collider(
      this.player,
      lowObstacleCollider,
      undefined,
      () => {
        const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
        const previousBottom = playerBody.prev.y + playerBody.height;
        const fallingOntoTop =
          playerBody.velocity.y >= 0 && previousBottom <= lowObstacleBody.top + 4;
        return !fallingOntoTop;
      },
    );
    this.physics.add.collider(this.player, this.highObstacleCollider, () => {
      this.handleHighObstacleContact();
    });
    this.physics.add.overlap(this.player, goalZone, () => {
      // 理论出口仍保留；高障碍 11 > 最大跳跃 10，正常玩法无法抵达。
      this.completeLevel();
    });

    const keyboard = this.input.keyboard;
    if (!keyboard) {
      throw new Error('第一关需要键盘输入。');
    }
    this.cursors = keyboard.createCursorKeys();
    keyboard.addCapture(['UP', 'LEFT', 'RIGHT', 'W', 'A', 'D']);
    this.keyA = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);

    this.createStatusHud();
    this.createGuideBar();
    this.refreshPracticeHud();
    this.syncGuide();
    sound.startLoop(SOUND_SLOTS.bgm);
  }

  public update(time: number): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const left = this.cursors.left.isDown || this.keyA.isDown;
    const right = this.cursors.right.isDown || this.keyD.isDown;

    if (time >= this.movementLockedUntil) {
      const horizontal = Number(right) - Number(left);
      this.player.setVelocityX(horizontal * LEVEL_ONE_CONFIG.player.moveSpeed);
      if (horizontal !== 0) {
        this.player.setFlipX(horizontal < 0);
      }
    }

    // 两个键都要读取 JustDown，避免同时按下时其中一个事件留到下一帧重复计数。
    const arrowJumpPressed = Phaser.Input.Keyboard.JustDown(this.cursors.up);
    const wJumpPressed = Phaser.Input.Keyboard.JustDown(this.keyW);
    const jumpPressed = arrowJumpPressed || wJumpPressed;
    const grounded = body.blocked.down || body.touching.down;
    if (!grounded) {
      this.fallSpeed = Math.max(this.fallSpeed, body.velocity.y);
    } else if (!this.wasGrounded) {
      // 落地瞬间按下落速度决定音量；刚出生时的轻微下沉不算落地。
      if (this.fallSpeed > 150) {
        sound.play(SOUND_SLOTS.land, {
          volume: Phaser.Math.Clamp(this.fallSpeed / 700, 0.35, 1),
        });
      }
      this.fallSpeed = 0;
    }
    this.wasGrounded = grounded;
    if (jumpPressed && grounded) {
      this.practiceJump();
    }

    const highBody = this.highObstacleCollider.body as Phaser.Physics.Arcade.StaticBody;
    if (this.highObstacleContactActive && body.right < highBody.left - 1) {
      this.highObstacleContactActive = false;
    }

    if (time >= this.guideOverrideUntil) {
      this.syncGuide();
    }
  }

  protected teardownLevel(): void {
    sound.stopLoop(SOUND_SLOTS.bgm);
  }

  private addStaticRect(
    x: number,
    y: number,
    width: number,
    height: number,
  ): Phaser.GameObjects.Rectangle {
    const collider = this.add.rectangle(x, y, width, height, 0x000000, 0).setVisible(false);
    this.physics.add.existing(collider, true);
    return collider;
  }

  private practiceJump(): void {
    const practice = advanceJumpPractice(
      { heightUnits: this.jumpHeightUnits, presses: this.practicePresses },
      LEVEL_ONE_CONFIG.jumpPractice.maxHeightUnits,
      LEVEL_ONE_CONFIG.jumpPractice.pressesPerUpgrade,
    );
    const previousHeightUnits = this.jumpHeightUnits;
    this.practicePresses = practice.presses;
    this.jumpHeightUnits = practice.heightUnits;
    // 跳得越高，起跳音越高；能力升级时再响一声提示。
    sound.play(SOUND_SLOTS.jump, { rate: 0.88 + this.jumpHeightUnits * 0.035 });
    if (practice.heightUnits > previousHeightUnits) {
      sound.play(SOUND_SLOTS.stepUp);
    }

    const gravity = this.physics.world.gravity.y;
    const heightPx = this.jumpHeightUnits * LEVEL_ONE_CONFIG.logicalUnitPx;
    this.player.setVelocityY(-Math.sqrt(2 * gravity * heightPx));
    this.refreshPracticeHud();
    this.syncGuide();
  }

  private handleHighObstacleContact(): void {
    const now = this.time.now;
    if (this.highObstacleContactActive || now < this.nextDamageAllowedAt) {
      return;
    }

    this.highObstacleContactActive = true;
    this.nextDamageAllowedAt = now + LEVEL_ONE_CONFIG.damage.recontactCooldownMs;
    this.movementLockedUntil = now + 220;
    this.scars = Math.min(
      LEVEL_ONE_CONFIG.damage.requiredScars,
      this.scars + 1,
    );
    sound.play(SOUND_SLOTS.wallHit);
    this.player.setVelocity(
      LEVEL_ONE_CONFIG.damage.knockbackX,
      LEVEL_ONE_CONFIG.damage.knockbackY,
    );
    this.player.setTint(0xff8a78);
    this.time.delayedCall(180, () => {
      if (this.player.active) {
        this.player.clearTint();
      }
    });
    this.refreshPracticeHud();
    this.showGuideOverride(
      `伤痕 ${this.scars} / ${LEVEL_ONE_CONFIG.damage.requiredScars} · 被高墙弹回`,
      '先远离高墙，继续练习跳跃能力。',
    );
    this.tryFailLevel();
  }

  private tryFailLevel(): void {
    const config = LEVEL_ONE_CONFIG;
    const failureAction = getJumpLevelFailureAction(
      this.scars,
      this.jumpHeightUnits,
      config.damage.requiredScars,
      config.jumpPractice.maxHeightUnits,
    );
    if (this.failureQueued || failureAction === 'none') {
      return;
    }

    this.failureQueued = true;
    this.player.setVelocity(0, 0);
    const canSkip = failureAction === 'skip';
    // 等 Arcade 当前碰撞回调结束后再停场景，避免在内部步进中销毁物理对象。
    queueMicrotask(() => {
      this.failLevel({
        title: '练习失败',
        message: canSkip
          ? '伤痕达到 3，且跳跃能力已经达到 10。可以重试或跳过本关。'
          : '伤痕达到 3，但跳跃能力尚未达到 10。需要重试后继续练习。',
        allowSkip: canSkip,
        allowRetry: true,
      });
    });
  }

  private createStatusHud(): void {
    const config = LEVEL_ONE_CONFIG;
    this.heightText = this.add
      .text(config.ui.heightTextX, config.ui.heightTextY, '', {
        ...TEXT_STYLE,
        fontSize: '18px',
      })
      .setDepth(100)
      .setScrollFactor(0);
    this.add
      .rectangle(
        config.ui.progressBarX,
        config.ui.progressBarY,
        config.ui.progressBarWidth,
        config.ui.progressBarHeight,
        0x3a2a23,
        0.25,
      )
      .setOrigin(0, 0.5)
      .setDepth(99)
      .setScrollFactor(0);
    this.jumpBarFill = this.add
      .rectangle(
        config.ui.progressBarX,
        config.ui.progressBarY,
        config.ui.progressBarWidth,
        config.ui.progressBarHeight,
        0xd06b45,
        1,
      )
      .setOrigin(0, 0.5)
      .setDepth(100)
      .setScrollFactor(0);
    this.pressesText = this.add
      .text(config.ui.pressesTextX, config.ui.pressesTextY, '', {
        ...TEXT_STYLE,
        fontSize: '15px',
        color: '#8b4f3f',
      })
      .setDepth(100)
      .setScrollFactor(0);
    this.scarText = this.add
      .text(config.ui.scarTextX, config.ui.scarTextY, '', {
        ...TEXT_STYLE,
        fontSize: '17px',
      })
      .setDepth(100)
      .setScrollFactor(0);

    for (let index = 0; index < config.damage.requiredScars; index += 1) {
      this.scarIcons.push(
        this.add
          .image(
            config.ui.scarTextX,
            config.ui.scarTextY + 10,
            ASSET_KEYS.scarIcon,
          )
          .setDisplaySize(config.ui.scarIconSize, config.ui.scarIconSize)
          .setDepth(101)
          .setScrollFactor(0),
      );
    }
  }

  private createGuideBar(): void {
    const config = LEVEL_ONE_CONFIG.ui;
    this.add
      .rectangle(
        config.guideX,
        config.guideY,
        config.guideWidth,
        config.guideHeight,
        0x241b15,
        0.9,
      )
      .setDepth(110)
      .setScrollFactor(0)
      .setStrokeStyle(3, 0xf5efe1, 0.9);
    this.add
      .rectangle(
        config.guideX - config.guideWidth / 2 + 22,
        config.guideY,
        8,
        config.guideHeight - 18,
        0xd06b45,
      )
      .setDepth(111)
      .setScrollFactor(0);
    this.add
      .text(
        config.guideX - config.guideWidth / 2 + 46,
        config.guideY - 20,
        '关卡引导',
        {
          ...TEXT_STYLE,
          fontSize: '14px',
          color: '#e5ad58',
          strokeThickness: 0,
        },
      )
      .setDepth(111)
      .setScrollFactor(0);
    this.guideDetailText = this.add
      .text(
        config.guideX - config.guideWidth / 2 + 46,
        config.guideY + 7,
        '',
        {
          ...TEXT_STYLE,
          fontSize: '18px',
          color: '#fff0c7',
          strokeThickness: 0,
        },
      )
      .setDepth(111)
      .setScrollFactor(0);
  }

  private refreshPracticeHud(): void {
    const config = LEVEL_ONE_CONFIG.jumpPractice;
    const ui = LEVEL_ONE_CONFIG.ui;
    const remainingPresses =
      config.pressesPerUpgrade - (this.practicePresses % config.pressesPerUpgrade);
    const heightRatio = Phaser.Math.Clamp(
      this.jumpHeightUnits / config.maxHeightUnits,
      0,
      1,
    );

    this.heightText.setText(
      `跳跃能力  ${this.jumpHeightUnits} / ${config.maxHeightUnits}`,
    );
    this.pressesText.setText(
      this.jumpHeightUnits >= config.maxHeightUnits
        ? '能力已练满'
        : `再跳 ${remainingPresses} 次 +1`,
    );
    this.scarText.setText(
      `伤痕  ${this.scars} / ${LEVEL_ONE_CONFIG.damage.requiredScars}`,
    );
    this.jumpBarFill.setDisplaySize(
      Math.max(ui.progressBarHeight, ui.progressBarWidth * heightRatio),
      ui.progressBarHeight,
    );

    const scarIconStartX =
      this.scarText.x + this.scarText.width + ui.scarIconTextGap;
    this.scarIcons.forEach((icon, index) => {
      icon.setX(scarIconStartX + index * (ui.scarIconSize + ui.scarIconGap));
      icon.setAlpha(index < this.scars ? 1 : 0.34);
    });
  }

  private syncGuide(): void {
    if (!this.guideDetailText) {
      return;
    }
    const config = LEVEL_ONE_CONFIG;
    const nextStep = getJumpGuideStep({
      playerX: this.player.x,
      jumpHeightUnits: this.jumpHeightUnits,
      maxHeightUnits: config.jumpPractice.maxHeightUnits,
      lowObstacleX: config.lowObstacle.x,
      lowObstacleWidth: config.lowObstacle.width,
      highObstacleX: config.highObstacle.x,
    });
    const guideText = this.getGuideText(nextStep);
    if (this.guideStep === nextStep && this.guideDetailText.text === guideText) {
      return;
    }
    this.guideStep = nextStep;
    this.guideDetailText.setText(guideText);
  }

  private getGuideText(step: JumpGuideStep): string {
    switch (step) {
      case 'jump':
        return '按 ↑ / W 跳过矮障碍，也可以原地练习跳跃';
      case 'practice':
        return '每跳 2 次提升 1 级，继续向右前进';
      case 'wall':
        return '高墙需要更高跳跃，注意伤痕达到 3 会失败';
      case 'maxed':
        return '跳跃能力已满，但最高跳跃仍低于高墙';
      case 'move':
      default:
        return '按 → / D 向右移动，靠近前方障碍';
    }
  }

  private showGuideOverride(title: string, detail: string): void {
    this.guideOverrideUntil = this.time.now + 2_200;
    this.guideDetailText.setText(`${title} · ${detail}`);
  }
}

const level: LevelDefinition = {
  metadata,
  sceneClass: JumpLevelScene,
};

export default level;
