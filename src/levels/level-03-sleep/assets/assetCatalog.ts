import Phaser from 'phaser';
import backgroundUrl from './final/bg-main.png';
import bedBaseUrl from './final/bed-base.png';
import blanketUrl from './final/blanket-body.png';
import clickBurstUrl from './final/click-burst.png';
import darkCircleUrl from './final/dark-circle.png';
import eyeStatesUrl from './final/eye-states.png';
import hudPanelUrl from './final/ui-hud-panel.png';
import sharedHeadPlaceholderUrl from '../../../shared/assets/placeholder/wingless-bird-head.png';
import { preparePlaceholderAssets } from './placeholderAssets';

export const SHARED_HEAD_ASSET_KEY = 'shared:wingless-bird:head';

export const ASSET_KEYS = {
  background: 'level-03-sleep:bg-main',
  bedBase: 'level-03-sleep:bed-base',
  blanket: 'level-03-sleep:blanket-body',
  playerHead: SHARED_HEAD_ASSET_KEY,
  eyeStates: 'level-03-sleep:eye-states',
  darkCircle: 'level-03-sleep:dark-circle',
  clickBurst: 'level-03-sleep:click-burst',
  hudPanel: 'level-03-sleep:ui-hud-panel',
} as const;

export const ASSET_SLOT_IDS = {
  background: 'bg-main',
  bedBase: 'bed-base',
  blanket: 'blanket-body',
  playerHead: 'player-head-shared',
  eyeStates: 'eye-states',
  darkCircle: 'dark-circle',
  clickBurst: 'click-burst',
  hudPanel: 'ui-hud-panel',
} as const;

export const EYE_STATE_FRAME_WIDTH = 126;
export const EYE_STATE_FRAME_HEIGHT = 78;
export const EYE_STATE_FRAME_COUNT = 8;

const IMAGE_ASSETS = [
  [ASSET_KEYS.background, backgroundUrl],
  [ASSET_KEYS.bedBase, bedBaseUrl],
  [ASSET_KEYS.blanket, blanketUrl],
  [ASSET_KEYS.darkCircle, darkCircleUrl],
  [ASSET_KEYS.clickBurst, clickBurstUrl],
  [ASSET_KEYS.hudPanel, hudPanelUrl],
  [ASSET_KEYS.playerHead, sharedHeadPlaceholderUrl],
] as const;

export function prepareLevelAssets(scene: Phaser.Scene): void {
  for (const [key, url] of IMAGE_ASSETS) {
    if (!scene.textures.exists(key)) {
      scene.load.image(key, url);
    }
  }
  if (!scene.textures.exists(ASSET_KEYS.eyeStates)) {
    scene.load.spritesheet(ASSET_KEYS.eyeStates, eyeStatesUrl, {
      frameWidth: EYE_STATE_FRAME_WIDTH,
      frameHeight: EYE_STATE_FRAME_HEIGHT,
    });
  }

  scene.load.once(Phaser.Loader.Events.COMPLETE, () => {
    for (const [key] of IMAGE_ASSETS) {
      if (scene.textures.exists(key)) {
        scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
    }
    if (scene.textures.exists(ASSET_KEYS.eyeStates)) {
      scene.textures.get(ASSET_KEYS.eyeStates).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }

    // 任意正式图缺失时，继续用相同 key 的代码占位保证关卡可玩。
    preparePlaceholderAssets(scene);
  });
}
