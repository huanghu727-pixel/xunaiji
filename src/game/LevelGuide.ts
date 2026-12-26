import Phaser from 'phaser';

export interface LevelGuideOptions {
  readonly x?: number;
  readonly y?: number;
  readonly width?: number;
  readonly height?: number;
  readonly accentColor?: number;
}

const GUIDE_TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  color: '#fff0c7',
  stroke: '#1a1014',
  strokeThickness: 3,
};

/** 统一的底部动态关卡引导条，只负责显示当前最相关的操作提示。 */
export class LevelGuide {
  private readonly detailText: Phaser.GameObjects.Text;

  public constructor(scene: Phaser.Scene, options: LevelGuideOptions = {}) {
    const x = options.x ?? 640;
    const y = options.y ?? 674;
    const width = options.width ?? 760;
    const height = options.height ?? 62;
    const accentColor = options.accentColor ?? 0xd06b45;

    scene.add
      .rectangle(x, y, width, height, 0x1a1014, 0.92)
      .setDepth(110)
      .setScrollFactor(0)
      .setStrokeStyle(3, 0xf2dfb5, 0.9);
    scene.add
      .rectangle(x - width / 2 + 22, y, 8, height - 18, accentColor)
      .setDepth(111)
      .setScrollFactor(0);
    scene.add
      .text(x - width / 2 + 46, y - 20, '关卡引导', {
        ...GUIDE_TEXT_STYLE,
        fontSize: '14px',
        color: '#e5ad58',
        strokeThickness: 0,
      })
      .setDepth(111)
      .setScrollFactor(0);
    this.detailText = scene.add
      .text(x - width / 2 + 46, y + 7, '', {
        ...GUIDE_TEXT_STYLE,
        fontSize: '18px',
        strokeThickness: 0,
      })
      .setDepth(111)
      .setScrollFactor(0);
  }

  public setText(text: string): void {
    if (this.detailText.text !== text) {
      this.detailText.setText(text);
    }
  }
}