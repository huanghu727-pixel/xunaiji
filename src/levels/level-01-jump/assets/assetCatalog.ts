import Phaser from 'phaser';
import backgroundUrl from './final/bg-main.png';
import goalFlagUrl from './final/goal-flag.png';
import highObstacleUrl from './final/obstacle-high.png';
import lowObstacleUrl from './final/obstacle-low.png';
import groundUrl from './final/platform-ground.png';
import scarIconUrl from './final/ui-scar.png';
import practicePanelUrl from './final/ui-practice-panel.png';
import playerPlaceholderUrl from '../../../shared/assets/placeholder/wingless-bird-idle.png';
import { preparePlaceholderAssets } from './placeholderAssets';

/** 共享角色库建立前沿用的稳定 key；其他关卡不得各自定义第二套鸟角色 key。 */
export const SHARED_PLAYER_ASSET_KEY = 'shared:wingless-bird:player-idle';

export const ASSET_KEYS = {
  background: 'level-01-jump:bg-main',
  ground: 'level-01-jump:platform-ground',
  lowObstacle: 'level-01-jump:obstacle-low',
  highObstacle: 'level-01-jump:obstacle-high',
  goalFlag: 'level-01-jump:goal-flag',
  scarIcon: 'level-01-jump:ui-scar',
  practicePanel: 'level-01-jump:ui-practice-panel',
  player: SHARED_PLAYER_ASSET_KEY,
} as const;

export const ASSET_SLOT_IDS = {
  background: 'bg-main',
  ground: 'platform-ground',
  lowObstacle: 'obstacle-low',
  highObstacle: 'obstacle-high',
  goalFlag: 'goal-flag',
  scarIcon: 'ui-scar',
  practicePanel: 'ui-practice-panel',
  player: 'player-shared-idle',
} as const;

const LEVEL_IMAGE_ASSETS = [
  [ASSET_KEYS.background, backgroundUrl],
  [ASSET_KEYS.ground, groundUrl],
  [ASSET_KEYS.lowObstacle, lowObstacleUrl],
  [ASSET_KEYS.highObstacle, highObstacleUrl],
  [ASSET_KEYS.goalFlag, goalFlagUrl],
  [ASSET_KEYS.scarIcon, scarIconUrl],
  [ASSET_KEYS.practicePanel, practicePanelUrl],
  [ASSET_KEYS.player, playerPlaceholderUrl],
] as const;

/**
 * 本关唯一素材准备入口。
 *
 * 正式素材优先加载；加载失败的槽位在 loader 完成后由相同 key 的占位实现补齐。
 * 玩法只依赖 ASSET_KEYS，不接触文件名或占位实现。
 */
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

    // 正式图缺失或加载失败时，仍用同一稳定 key 的代码占位补齐。
    preparePlaceholderAssets(scene);
  });
}
