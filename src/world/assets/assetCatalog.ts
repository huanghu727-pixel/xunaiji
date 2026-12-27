import Phaser from 'phaser';
import playerIdleUrl from '../../shared/assets/placeholder/wingless-bird-idle.png';

export const WORLD_ASSET_KEYS = {
  player: 'world:kiwi-idle',
} as const;

export const WORLD_ASSET_SLOT_IDS = {
  player: 'world-player-idle',
} as const;

/** 世界地图与建筑通道的唯一素材准备入口。 */
export function prepareWorldAssets(scene: Phaser.Scene): void {
  if (!scene.textures.exists(WORLD_ASSET_KEYS.player)) {
    scene.load.image(WORLD_ASSET_KEYS.player, playerIdleUrl);
  }
  scene.load.once(Phaser.Loader.Events.COMPLETE, () => {
    if (scene.textures.exists(WORLD_ASSET_KEYS.player)) {
      scene.textures.get(WORLD_ASSET_KEYS.player).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
  });
}