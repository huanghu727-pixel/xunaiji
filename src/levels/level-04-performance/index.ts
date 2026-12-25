import type { LevelDefinition, LevelMetadata } from '../../game/contracts';
import { LevelScene } from '../../game/LevelScene';
import { ASSET_KEYS, prepareLevelAssets } from './assets/assetCatalog';
import { LEVEL_FOUR_CONFIG } from './config';
import {
  advanceSafeHold,
  getHeightStatus,
  getNormalizedHeight,
} from './mechanics';

export const metadata: LevelMetadata = {
  id: 'level-04-performance',
  title: '业绩第一',
  order: 4,
  summary: '让不断增高的文件堆保持在安全区间，连续坚持三十秒。',
};

const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  fontSize: '20px',
  color: '#edf6ff',
  stroke: '#07111f',
  strokeThickness: 5,
};

class PerformanceLevelScene extends LevelScene {
  private sheets: Phaser.GameObjects.Image[] = [];
  private height = LEVEL_FOUR_CONFIG.stack.initialHeight;
  private safeHoldMs = 0;
  private statusText!: Phaser.GameObjects.Text;
  private heightText!: Phaser.GameObjects.Text;
  private finished = false;

  public constructor() {
    super(metadata.id);
  }

  protected preloadLevel(): void {
    prepareLevelAssets(this);
  }

  protected buildLevel(): void {
    this.height = LEVEL_FOUR_CONFIG.stack.initialHeight;
    this.safeHoldMs = 0;
    this.sheets = [];
    this.finished = false;

    const config = LEVEL_FOUR_CONFIG;
    const stack = config.stack;
    this.cameras.main.setBackgroundColor('#0b1421');
    this.add
      .image(0, 0, ASSET_KEYS.background)
      .setOrigin(0)
      .setDisplaySize(1280, 720)
      .setDepth(-20);

    const safeCenterY =
      stack.bottomY - ((stack.safeMin + stack.safeMax) / 2) * stack.visualHeightPx;
    const safeHeight = (stack.safeMax - stack.safeMin) * stack.visualHeightPx;
    this.add
      .image(config.ui.safeBandX, safeCenterY, ASSET_KEYS.safeBand)
      .setDisplaySize(config.ui.dangerLineWidth, safeHeight)
      .setDepth(0);
    this.add
      .image(config.ui.safeBandX, stack.bottomY - stack.visualHeightPx, ASSET_KEYS.dangerLine)
      .setDisplaySize(config.ui.dangerLineWidth, 10)
      .setDepth(0);
    this.add
      .image(config.ui.safeBandX, stack.bottomY, ASSET_KEYS.dangerLine)
      .setDisplaySize(config.ui.dangerLineWidth, 10)
      .setDepth(0);

    const spacing = stack.visualHeightPx / stack.sheetCount;
    for (let index = 0; index < stack.sheetCount; index += 1) {
      this.sheets.push(
        this.add
          .image(stack.stackX, stack.bottomY - index * spacing, ASSET_KEYS.sheet)
          .setOrigin(0.5, 1)
          .setDisplaySize(stack.stackWidth, 14)
          .setDepth(2 + index * 0.01),
      );
    }

    this.statusText = this.add
      .text(config.ui.panelX, config.ui.panelY, '', {
        ...TEXT_STYLE,
        fontSize: '22px',
      })
      .setDepth(100);
    this.heightText = this.add
      .text(config.ui.panelX, config.ui.panelY + 42, '', {
        ...TEXT_STYLE,
        color: '#ffe1a3',
      })
      .setDepth(100);
    this.add
      .text(970, 680, '每次点击只执行一次\n不支持按住连续操作', {
        ...TEXT_STYLE,
        fontSize: '16px',
        color: '#a9bdcd',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5)
      .setDepth(100);

    this.createButton(
      config.buttons.addX,
      config.buttons.addY,
      ASSET_KEYS.addButton,
      '加文件',
      () => this.changeHeight(config.stack.buttonStep),
    );
    this.createButton(
      config.buttons.removeX,
      config.buttons.removeY,
      ASSET_KEYS.removeButton,
      '减文件',
      () => this.changeHeight(-config.stack.buttonStep),
    );
    this.refreshVisuals();
  }

  public update(_time: number, delta: number): void {
    if (this.finished) {
      return;
    }

    const config = LEVEL_FOUR_CONFIG;
    this.height += (config.stack.growthPerSecond * delta) / 1_000;
    const status = getHeightStatus(this.height, config.stack.safeMin, config.stack.safeMax);
    if (status === 'failed') {
      this.failWithHeight();
      return;
    }

    this.safeHoldMs = advanceSafeHold(this.safeHoldMs, status === 'safe', delta);
    this.refreshVisuals();
    if (this.safeHoldMs >= config.targetHoldMs) {
      this.finished = true;
      this.completeLevel();
    }
  }

  private createButton(
    x: number,
    y: number,
    texture: string,
    label: string,
    onClick: () => void,
  ): void {
    const config = LEVEL_FOUR_CONFIG.buttons;
    this.add.image(x, y, texture).setDisplaySize(config.width, config.height).setDepth(10);
    this.add
      .text(x, y + config.height / 2 + 24, label, {
        ...TEXT_STYLE,
        fontSize: '20px',
      })
      .setOrigin(0.5)
      .setDepth(11);
    this.add
      .zone(x, y, config.width, config.height)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        if (!this.finished) {
          onClick();
        }
      });
  }

  private changeHeight(change: number): void {
    this.height += change;
    const config = LEVEL_FOUR_CONFIG;
    const status = getHeightStatus(this.height, config.stack.safeMin, config.stack.safeMax);
    if (status === 'failed') {
      this.failWithHeight();
      return;
    }
    if (status !== 'safe') {
      this.safeHoldMs = 0;
    }
    this.refreshVisuals();
  }

  private failWithHeight(): void {
    if (this.finished) {
      return;
    }
    this.finished = true;
    this.failLevel({
      title: '文件高度失控',
      message:
        this.height < 0
          ? '文件高度已经低于 0，业绩彻底清空。'
          : '文件堆已经超过画布顶部，无法继续维持。',
      allowSkip: false,
      allowRetry: true,
    });
  }

  private refreshVisuals(): void {
    const config = LEVEL_FOUR_CONFIG;
    const normalizedHeight = getNormalizedHeight(this.height);
    const visibleSheets = Math.min(
      config.stack.sheetCount,
      Math.ceil(normalizedHeight * config.stack.sheetCount),
    );
    this.sheets.forEach((sheet, index) => {
      sheet.setVisible(index < visibleSheets);
    });

    const status = getHeightStatus(this.height, config.stack.safeMin, config.stack.safeMax);
    this.statusText.setText(
      `安全区连续保持  ${(this.safeHoldMs / 1_000).toFixed(1)} / ${(config.targetHoldMs / 1_000).toFixed(0)} 秒`,
    );
    this.heightText.setText(
      `文件高度 ${(normalizedHeight * 100).toFixed(0)}% · ${status === 'safe' ? '安全区间' : '危险区间'}`,
    );
  }
}

const level: LevelDefinition = {
  metadata,
  sceneClass: PerformanceLevelScene,
};

export default level;