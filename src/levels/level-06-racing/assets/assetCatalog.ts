import Phaser from 'phaser';
import backgroundUrl from './final/bg-main.png';
import bannerUrl from './final/track-banner.png';
import roadSegmentUrl from './final/road-segment.png';
import laneMarkUrl from './final/lane-mark.png';
import playerCarUrl from './final/player-car.png';
import trafficCarUrl from './final/traffic-car.png';
import finishLineUrl from './final/finish-line.png';
import collisionFlashUrl from './final/collision-flash.png';
import { preparePlaceholderAssets } from './placeholderAssets';

export const ASSET_KEYS = {
  background: 'level-06-racing:bg-main',
  banner: 'level-06-racing:track-banner',
  roadSegment: 'level-06-racing:road-segment',
  laneMark: 'level-06-racing:lane-mark',
  playerCar: 'level-06-racing:player-car',
  trafficCar: 'level-06-racing:traffic-car',
  finishLine: 'level-06-racing:finish-line',
  collisionFlash: 'level-06-racing:collision-flash',
} as const;

export const ASSET_SLOT_IDS = {
  background: 'bg-main',
  banner: 'track-banner',
  roadSegment: 'road-segment',
  laneMark: 'lane-mark',
  playerCar: 'player-car',
  trafficCar: 'traffic-car',
  finishLine: 'finish-line',
  collisionFlash: 'collision-flash',
} as const;

const LEVEL_IMAGE_ASSETS = [
  [ASSET_KEYS.background, backgroundUrl],
  [ASSET_KEYS.banner, bannerUrl],
  [ASSET_KEYS.roadSegment, roadSegmentUrl],
  [ASSET_KEYS.laneMark, laneMarkUrl],
  [ASSET_KEYS.playerCar, playerCarUrl],
  [ASSET_KEYS.trafficCar, trafficCarUrl],
  [ASSET_KEYS.finishLine, finishLineUrl],
  [ASSET_KEYS.collisionFlash, collisionFlashUrl],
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
    preparePlaceholderAssets(scene);
  });
}
