import type { LevelDefinition, LevelMetadata } from '../../game/contracts';
import { LevelScene } from '../../game/LevelScene';
import { sound } from '../../shared/audio/soundEngine';
import { LEVEL_SOUNDS, SOUND_SLOTS } from './assets/soundSlots';

// 复制整个 _template 文件夹并改成 level-02-your-topic 后，修改这里的 id。
// id 必须与文件夹名完全一致；order 决定它在流程中的位置。
// 实现正式关卡时，必须同时补全 assets/ASSET_SLOTS.md、稳定素材 key、
// 占位实现和正式素材入口；说明见 docs/LEVEL_GUIDE.md。
export const metadata: LevelMetadata = {
  id: 'level-02-rename-me',
  title: '在这里填写关卡名称',
  order: 2,
  summary: '用一句话说明这一关的玩法。',
};

class TemplateLevelScene extends LevelScene {
  public constructor() {
    super(metadata.id);
  }

  protected preloadLevel(): void {
    sound.register(LEVEL_SOUNDS);
  }

  protected buildLevel(): void {
    this.cameras.main.setBackgroundColor('#0d1b2a');

    this.add
      .text(640, 236, '这是一个空白关卡模板', {
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5);

    this.add
      .text(640, 310, '先补全 assets/ASSET_SLOTS.md 与可替换素材模块，再实现玩法。\n准备好后，点击下方按钮或按回车完成本关。', {
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        fontSize: '21px',
        color: '#a9bad0',
        align: 'center',
        lineSpacing: 10,
      })
      .setOrigin(0.5);

    const button = this.add
      .rectangle(640, 460, 300, 70, 0x2dd4bf, 1)
      .setStrokeStyle(2, 0x99f6e4)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(640, 460, '完成这一关', {
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#06221f',
      })
      .setOrigin(0.5);

    button.on('pointerdown', () => {
      sound.play(SOUND_SLOTS.complete);
      this.completeLevel();
    });
    this.input.keyboard?.once('keydown-ENTER', () => {
      sound.play(SOUND_SLOTS.complete);
      this.completeLevel();
    });
  }

  protected teardownLevel(): void {
    // 本关若有循环音乐或环境音，在这里停止。
  }
}

const level: LevelDefinition = {
  metadata,
  sceneClass: TemplateLevelScene,
};

export default level;
