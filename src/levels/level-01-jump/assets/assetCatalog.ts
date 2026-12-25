import type Phaser from 'phaser';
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
  player: SHARED_PLAYER_ASSET_KEY,
} as const;

export const ASSET_SLOT_IDS = {
  background: 'bg-main',
  ground: 'platform-ground',
  lowObstacle: 'obstacle-low',
  highObstacle: 'obstacle-high',
  goalFlag: 'goal-flag',
  scarIcon: 'ui-scar',
  player: 'player-shared-idle',
} as const;

/**
 * 本关唯一素材准备入口。
 *
 * 正式素材到位后，在这里优先加载 assets/final/ 中的文件；若某个 key 没有正式
 * 文件，再调用占位实现补齐。玩法只依赖 ASSET_KEYS，不接触文件名或占位实现。
 */
export function prepareLevelAssets(scene: Phaser.Scene): void {
  preparePlaceholderAssets(scene);
}