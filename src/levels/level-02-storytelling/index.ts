import type { LevelDefinition, LevelMetadata } from '../../game/contracts';
import { LevelScene } from '../../game/LevelScene';
import { sound } from '../../shared/audio/soundEngine';
import { ASSET_KEYS, prepareLevelAssets } from './assets/assetCatalog';
import { LEVEL_SOUNDS, SOUND_SLOTS } from './assets/soundSlots';
import { LEVEL_TWO_CONFIG } from './config';
import { STORY_CONTENT, type StoryOptionContent } from './content';
import {
  getAttemptProgress,
  getStorytellingGuideStep,
  recordOptionAttempt,
} from './mechanics';

export const metadata: LevelMetadata = {
  id: 'level-02-storytelling',
  title: '学讲故事',
  order: 2,
  summary: '记住故事，却在四个选项里一次次留下新的伤痕。',
  skipAfterFailure: true,
};

const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  color: '#35201d',
  stroke: '#f2dfb5',
  strokeThickness: 1,
};

const HUD_TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  color: '#fff0c7',
  stroke: '#1a1014',
  strokeThickness: 3,
};

class StorytellingLevelScene extends LevelScene {
  private attemptedOptions = new Set<string>();
  private scarIcons: Phaser.GameObjects.Image[] = [];
  private player!: Phaser.GameObjects.Image;
  private scarText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private storyContainer: Phaser.GameObjects.Container | null = null;
  private questionContainer: Phaser.GameObjects.Container | null = null;
  private countdownEvent: Phaser.Time.TimerEvent | null = null;
  private guideDetailText!: Phaser.GameObjects.Text;
  private remainingStorySeconds = 5;
  private selectionLocked = false;

  public constructor() {
    super(metadata.id);
  }

  protected preloadLevel(): void {
    prepareLevelAssets(this);
    sound.register(LEVEL_SOUNDS);
  }

  protected buildLevel(): void {
    // 普通进入和顶部重新开始会清空记录；失败后的“重试”保留已尝试选项与伤痕。
    if (!this.isRetryAttempt) {
      this.attemptedOptions.clear();
    }
    this.scarIcons = [];
    this.storyContainer = null;
    this.questionContainer = null;
    this.countdownEvent = null;
    this.selectionLocked = false;

    const config = LEVEL_TWO_CONFIG;
    this.cameras.main.setBackgroundColor('#151221');
    this.add
      .image(0, 0, ASSET_KEYS.background)
      .setOrigin(0)
      .setDisplaySize(config.worldWidth, config.worldHeight)
      .setDepth(-20);
    this.player = this.add
      .image(config.player.x, config.player.y, ASSET_KEYS.player)
      .setOrigin(0.5, 1)
      .setDisplaySize(config.player.displayWidth, config.player.displayHeight)
      .setDepth(20);

    this.createHud();
    this.createGuideBar();
    if (this.isRetryAttempt) {
      this.showQuestion();
    } else {
      this.showStory();
    }
    sound.startLoop(SOUND_SLOTS.bgm);
  }

  private createHud(): void {
    const config = LEVEL_TWO_CONFIG;
    this.scarText = this.add
      .text(config.ui.scarTextX, config.ui.scarTextY, '', {
        ...HUD_TEXT_STYLE,
        fontSize: '19px',
      })
      .setDepth(100)
      .setScrollFactor(0);
    this.progressText = this.add
      .text(config.ui.progressTextX, config.ui.progressTextY, '', {
        ...HUD_TEXT_STYLE,
        fontSize: '18px',
        color: '#f4bf4f',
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

    this.refreshHud();
  }

  private createGuideBar(): void {
    const config = LEVEL_TWO_CONFIG.ui;
    this.add
      .rectangle(
        config.guideX,
        config.guideY,
        config.guideWidth,
        config.guideHeight,
        0x1a1014,
        0.92,
      )
      .setDepth(110)
      .setScrollFactor(0)
      .setStrokeStyle(3, 0xf2dfb5, 0.9);
    this.add
      .rectangle(
        config.guideX - config.guideWidth / 2 + 22,
        config.guideY,
        8,
        config.guideHeight - 18,
        0xb0513e,
      )
      .setDepth(111)
      .setScrollFactor(0);
    this.add
      .text(
        config.guideX - config.guideWidth / 2 + 46,
        config.guideY - 20,
        '关卡引导',
        {
          ...HUD_TEXT_STYLE,
          fontSize: '14px',
          color: '#e7ad57',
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
          ...HUD_TEXT_STYLE,
          fontSize: '18px',
          color: '#fff0c7',
          strokeThickness: 0,
        },
      )
      .setDepth(111)
      .setScrollFactor(0);
  }

  private showStory(): void {
    sound.play(SOUND_SLOTS.pageOpen);
    const config = LEVEL_TWO_CONFIG;
    this.remainingStorySeconds = config.story.displayDurationMs / config.story.countdownIntervalMs;
    const container = this.add.container(0, 0).setDepth(10);
    const book = this.add
      .image(config.story.bookX, config.story.bookY, ASSET_KEYS.storyBook)
      .setDisplaySize(config.story.bookWidth, config.story.bookHeight);
    const label = this.add
      .text(config.story.leftPageX, config.story.labelY, STORY_CONTENT.label, {
        ...TEXT_STYLE,
        fontSize: '13px',
        color: '#7c4b3e',
        strokeThickness: 0,
      })
      .setOrigin(0.5);
    const title = this.add
      .text(config.story.leftPageX, config.story.titleY, STORY_CONTENT.title, {
        ...TEXT_STYLE,
        fontFamily: '"Noto Serif CJK SC", "Songti SC", serif',
        fontSize: '28px',
        color: '#4e3029',
        strokeThickness: 0,
      })
      .setOrigin(0.5);
    const pageLineStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      ...TEXT_STYLE,
      fontSize: '17px',
      color: '#503b32',
      strokeThickness: 0,
      align: 'center',
    };
    const leftPageLines = STORY_CONTENT.leftPageLines.map((line, index) =>
      this.add
        .text(
          config.story.leftPageX,
          config.story.firstLineY + index * config.story.lineSpacing,
          line,
          pageLineStyle,
        )
        .setOrigin(0.5),
    );
    const rightPageLines = STORY_CONTENT.rightPageLines.map((line, index) =>
      this.add
        .text(
          config.story.rightPageX,
          config.story.firstLineY + index * config.story.lineSpacing,
          line,
          pageLineStyle,
        )
        .setOrigin(0.5),
    );

    container.add([
      book,
      label,
      title,
      ...leftPageLines,
      ...rightPageLines,
    ]);
    this.storyContainer = container;
    this.syncGuide();

    this.countdownEvent = this.time.addEvent({
      delay: config.story.countdownIntervalMs,
      loop: true,
      callback: () => {
        this.remainingStorySeconds = Math.max(0, this.remainingStorySeconds - 1);
        if (this.remainingStorySeconds > 0) {
          sound.play(SOUND_SLOTS.tick);
        }
        this.syncGuide();
      },
    });
    this.time.delayedCall(config.story.displayDurationMs, () => {
      this.showQuestion();
    });
  }

  private showQuestion(): void {
    sound.play(SOUND_SLOTS.pageTurn);
    this.countdownEvent?.remove(false);
    this.countdownEvent = null;
    this.storyContainer?.destroy(true);
    this.storyContainer = null;
    this.questionContainer?.destroy(true);

    const config = LEVEL_TWO_CONFIG;
    const container = this.add.container(0, 0).setDepth(10);
    const card = this.add
      .image(config.question.cardX, config.question.cardY, ASSET_KEYS.questionCard)
      .setDisplaySize(config.question.cardWidth, config.question.cardHeight);
    const question = this.add
      .text(config.question.cardX, config.question.cardY, STORY_CONTENT.question, {
        ...TEXT_STYLE,
        fontSize: '20px',
        align: 'center',
        wordWrap: { width: 790 },
      })
      .setOrigin(0.5);
    container.add([card, question]);

    STORY_CONTENT.options.forEach((option, index) => {
      const position = config.options.positions[index];
      if (!position) {
        throw new Error(`第二关缺少第 ${index + 1} 个选项的位置。`);
      }
      const attempted = this.attemptedOptions.has(option.id);
      const optionCard = this.add
        .image(position.x, position.y, ASSET_KEYS.optionCard)
        .setDisplaySize(config.options.width, config.options.height);
      const letter = this.add
        .text(position.x - config.options.width / 2 + 42, position.y - 38, option.letter, {
          ...TEXT_STYLE,
          fontSize: '30px',
          color: '#a94c3b',
        })
        .setOrigin(0.5);
      const label = this.add
        .text(position.x, position.y - 8, option.label, {
          ...TEXT_STYLE,
          fontSize: '22px',
        })
        .setOrigin(0.5);
      const status = this.add
        .text(position.x, position.y + 37, attempted ? '已尝试' : '点击选择', {
          ...TEXT_STYLE,
          fontSize: '15px',
          color: attempted ? '#8a7364' : '#5d4939',
        })
        .setOrigin(0.5);
      const zone = this.add
        .zone(position.x, position.y, config.options.width, config.options.height)
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      if (attempted) {
        optionCard.setTint(0x62515b).setAlpha(0.68);
        zone.disableInteractive();
      } else {
        zone.on('pointerover', () => optionCard.setTint(0xb8eee4));
        zone.on('pointerout', () => optionCard.clearTint());
        zone.on('pointerdown', () => this.selectOption(option, optionCard, status, zone));
      }

      container.add([optionCard, letter, label, status, zone]);
    });

    this.questionContainer = container;
    this.selectionLocked = false;
    this.refreshHud();
    this.syncGuide();
  }

  private selectOption(
    option: StoryOptionContent,
    card: Phaser.GameObjects.Image,
    status: Phaser.GameObjects.Text,
    zone: Phaser.GameObjects.Zone,
  ): void {
    if (this.selectionLocked || this.attemptedOptions.has(option.id)) {
      return;
    }

    this.selectionLocked = true;
    this.attemptedOptions = recordOptionAttempt(this.attemptedOptions, option.id);
    const progress = getAttemptProgress(
      this.attemptedOptions,
      STORY_CONTENT.options.map((item) => item.id),
    );

    card.setTint(0x8f5f62);
    status.setText('已尝试').setColor('#ffd0c8');
    zone.disableInteractive();
    this.player.setTint(0xff8a78);
    sound.play(SOUND_SLOTS.wrong);
    this.refreshHud();
    this.syncGuide();

    this.time.delayedCall(LEVEL_TWO_CONFIG.damage.failureDelayMs, () => {
      this.failLevel({
        title: progress.allAttempted ? '四个选项都已尝试' : '这个选项没有通过',
        message: progress.allAttempted
          ? '四个不同选项都已尝试，故事练习仍然无法通过。'
          : `${option.letter} 选项没有通过。伤痕 ${progress.attemptedCount} / ${progress.totalCount}，请重试其他选项。`,
        allowSkip: progress.allAttempted,
        allowRetry: !progress.allAttempted,
      });
    });
  }

  private refreshHud(): void {
    const config = LEVEL_TWO_CONFIG;
    const progress = getAttemptProgress(
      this.attemptedOptions,
      STORY_CONTENT.options.map((option) => option.id),
    );
    this.scarText.setText(`伤痕  ${progress.attemptedCount} / ${config.damage.requiredScars}`);
    this.progressText.setText(`已尝试选项  ${progress.attemptedCount} / ${progress.totalCount}`);

    const scarIconStartX =
      this.scarText.x + this.scarText.width + config.ui.scarIconTextGap;
    this.scarIcons.forEach((icon, index) => {
      icon.setX(
        scarIconStartX + index * (config.ui.scarIconSize + config.ui.scarIconGap),
      );
      icon.setAlpha(index < progress.attemptedCount ? 1 : 0.34);
    });
  }

  private syncGuide(): void {
    if (!this.guideDetailText) {
      return;
    }
    const progress = getAttemptProgress(
      this.attemptedOptions,
      STORY_CONTENT.options.map((option) => option.id),
    );
    const step = getStorytellingGuideStep({
      storyVisible: this.storyContainer !== null,
      selectionLocked: this.selectionLocked,
      attemptedCount: progress.attemptedCount,
      totalCount: progress.totalCount,
      isRetryAttempt: this.isRetryAttempt,
    });
    const guideText = this.getGuideText(step, progress.attemptedCount, progress.totalCount);
    if (this.guideDetailText.text !== guideText) {
      this.guideDetailText.setText(guideText);
    }
  }

  protected teardownLevel(): void {
    sound.stopLoop(SOUND_SLOTS.bgm);
  }

  private getGuideText(
    step: ReturnType<typeof getStorytellingGuideStep>,
    attemptedCount: number,
    totalCount: number,
  ): string {
    switch (step) {
      case 'story':
        return `先记住故事内容 · ${this.remainingStorySeconds} 秒后进入答题`;
      case 'retry':
        return '这是重试 · 请选择一个尚未尝试的选项';
      case 'last-choice':
        return `已尝试 ${attemptedCount} / ${totalCount} · 还剩最后一个选项`;
      case 'resolving':
        return '选项没有通过 · 正在进入失败结算';
      case 'complete':
        return '四个选项均已尝试 · 现在可以选择跳过';
      case 'choose':
      default:
        return '阅读题目 · 每次选择都会失败并增加一道伤痕';
    }
  }
}

const level: LevelDefinition = {
  metadata,
  sceneClass: StorytellingLevelScene,
};

export default level;
