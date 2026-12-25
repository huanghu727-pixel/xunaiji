import Phaser from 'phaser';
import backgroundUrl from './final/bg-main.png';
import optionCardUrl from './final/option-card.png';
import questionCardUrl from './final/question-card.png';
import scarIconUrl from './final/ui-scar.png';
import hudPanelUrl from './final/ui-hud-panel.png';
import storyBookUrl from './final/story-book.png';
import playerPlaceholderUrl from '../../../shared/assets/placeholder/wingless-bird-idle.png';
import { preparePlaceholderAssets } from './placeholderAssets';

/** 与第一关及未来共享角色库保持同一个稳定 key。 */
export const SHARED_PLAYER_ASSET_KEY = 'shared:wingless-bird:player-idle';

export const ASSET_KEYS = {
  background: 'level-02-storytelling:bg-main',
  storyBook: 'level-02-storytelling:story-book',
  questionCard: 'level-02-storytelling:question-card',
  optionCard: 'level-02-storytelling:option-card',
  scarIcon: 'level-02-storytelling:ui-scar',
  hudPanel: 'level-02-storytelling:ui-hud-panel',
  player: SHARED_PLAYER_ASSET_KEY,
} as const;

export const ASSET_SLOT_IDS = {
  background: 'bg-main',
  storyBook: 'story-book',
  questionCard: 'question-card',
  optionCard: 'option-card',
  scarIcon: 'ui-scar',
  hudPanel: 'ui-hud-panel',
  player: 'player-shared-idle',
} as const;

const LEVEL_IMAGE_ASSETS = [
  [ASSET_KEYS.background, backgroundUrl],
  [ASSET_KEYS.storyBook, storyBookUrl],
  [ASSET_KEYS.questionCard, questionCardUrl],
  [ASSET_KEYS.optionCard, optionCardUrl],
  [ASSET_KEYS.scarIcon, scarIconUrl],
  [ASSET_KEYS.hudPanel, hudPanelUrl],
  [ASSET_KEYS.player, playerPlaceholderUrl],
] as const;

export function prepareLevelAssets(scene: Phaser.Scene): void {
  for (const [key, url] of LEVEL_IMAGE_ASSETS) {
    if (!scene.textures.exists(key)) {
      scene.load.image(key, url);
    }
  }

  scene.load.once(Phaser.Loader.Events.COMPLETE, () => {
    for (const [key] of LEVEL_IMAGE_ASSETS) {
      if (scene.textures.exists(key)) {
        scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
    }

    // 正式图缺失或加载失败时，继续用同一稳定 key 的代码占位补齐。
    preparePlaceholderAssets(scene);
  });
}
