import type { LevelDefinition, LevelMetadata } from '../../game/contracts';
import { LevelScene } from '../../game/LevelScene';
import { ASSET_KEYS, prepareLevelAssets } from './assets/assetCatalog';
import { LEVEL_FOUR_CONFIG } from './config';
import {
  advanceSurvivalHold,
  applyWork,
  getFileGrowthPerSecond,
  getNormalizedHeight,
  isOverSafetyLine,
} from './mechanics';

export const metadata: LevelMetadata = {
  id: 'level-04-performance',
  title: '业绩第一',
  order: 4,
  summary: '持续处理不断增长的工作文件，在安全线下方坚持十秒。',
};

const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  fontSize: '20px',
  color: '#241b15',
  stroke: '#f5efe1',
  strokeThickness: 2,
};

const HUD_TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  fontSize: '20px',
  color: '#fff0c7',
  stroke: '#1a1014',
  strokeThickness: 3,
};

class PerformanceLevelScene extends LevelScene {
  private sheets: Phaser.GameObjects.Image[] = [];
  private height: number = LEVEL_FOUR_CONFIG.stack.initialHeight;
  private survivalMs = 0;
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
    this.survivalMs = 0;
    this.sheets = [];
    this.finished = false;

    const config = LEVEL_FOUR_CONFIG;
    const stack = config.stack;
    this.cameras.main.setBackgroundColor('#faf8ef');
    this.add
      .image(0, 0, ASSET_KEYS.background)
      .setOrigin(0)
      .setDisplaySize(1280, 720)
      .setDepth(-20);

    this.add
      .image(config.worker.x, config.worker.y, ASSET_KEYS.worker)
      .setOrigin(0.5, 1)
      .setDisplaySize(config.worker.displayWidth, config.worker.displayHeight)
      .setDepth(1);
    this.add
      .image(config.ui.panelImageX, config.ui.panelImageY, ASSET_KEYS.hudPanel)
      .setOrigin(0)
      .setDisplaySize(config.ui.panelWidth, config.ui.panelHeight)
      .setDepth(99);

    const safetyY = stack.bottomY - stack.safetyLine * stack.visualHeightPx;
    this.add
      .image(config.ui.safetyLineX, safetyY, ASSET_KEYS.safetyLine)
      .setDisplaySize(config.ui.safetyLineWidth, 10)
      .setDepth(0);
    this.add
      .text(
        config.ui.safetyLineX - config.ui.safetyLineWidth / 2 + 12,
        safetyY - 30,
        '安全线',
        {
          ...TEXT_STYLE,
          fontSize: '17px',
          color: '#9c4938',
        },
      )
      .setDepth(3);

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
        ...HUD_TEXT_STYLE,
        fontSize: '22px',
      })
      .setDepth(100);
    this.heightText = this.add
      .text(config.ui.panelX, config.ui.panelY + 42, '', {
        ...HUD_TEXT_STYLE,
        color: '#f4bf4f',
      })
      .setDepth(100);

    this.createWorkButton();
    this.add
      .text(
        config.button.x,
        config.button.y + 150,
        '做工作会减少工作文件\n文件为零时堆积速度会加快',
        {
          ...HUD_TEXT_STYLE,
          fontSize: '16px',
          color: '#ffe7a8',
          align: 'center',
          lineSpacing: 8,
        },
      )
      .setOrigin(0.5)
      .setDepth(100);
    this.refreshVisuals();
  }

  public update(_time: number, delta: number): void {
    if (this.finished) {
      return;
    }

    const config = LEVEL_FOUR_CONFIG;
    const stack = config.stack;
    const growthRate = getFileGrowthPerSecond(
      this.height,
      stack.growthPerSecond,
      stack.zeroGrowthMultiplier,
    );
    this.height += (growthRate * delta) / 1_000;

    if (isOverSafetyLine(this.height, stack.safetyLine)) {
      this.failAtSafetyLine();
      return;
    }

    this.survivalMs = advanceSurvivalHold(this.survivalMs, true, delta);
    this.refreshVisuals();
    if (this.survivalMs >= config.targetHoldMs) {
      this.finished = true;
      this.completeLevel();
    }
  }

  private createWorkButton(): void {
    const config = LEVEL_FOUR_CONFIG;
    const button = config.button;
    this.add
      .image(button.x, button.y, ASSET_KEYS.workButton)
      .setDisplaySize(button.width, button.height)
      .setDepth(10);
    this.add
      .text(button.x, button.y + button.height / 2 + 24, '做工作', {
        ...HUD_TEXT_STYLE,
        fontSize: '20px',
      })
      .setOrigin(0.5)
      .setDepth(11);
    this.add
      .zone(button.x, button.y, button.width, button.height)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        if (!this.finished) {
          this.height = applyWork(this.height, config.stack.workStep);
          this.refreshVisuals();
        }
      });
  }

  private failAtSafetyLine(): void {
    if (this.finished) {
      return;
    }
    this.finished = true;
    this.failLevel({
      title: '工作文件越过安全线',
      message: '文件堆已经超过安全线，本次业绩维持失败。',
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

    const zeroAccelerating = this.height <= 0;
    this.statusText.setText(
      `低于安全线保持  ${(this.survivalMs / 1_000).toFixed(1)} / ${(config.targetHoldMs / 1_000).toFixed(0)} 秒`,
    );
    this.heightText.setText(
      zeroAccelerating
        ? '工作文件 0% · 文件为零，堆积加速'
        : `工作文件 ${(normalizedHeight * 100).toFixed(0)}% · 持续增加`,
    );
  }
}

const level: LevelDefinition = {
  metadata,
  sceneClass: PerformanceLevelScene,
};

export default level;
