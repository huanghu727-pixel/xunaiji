import Phaser from 'phaser';
import backgroundUrl from './final/bg-main.png';
import birdArmUrl from './final/bird-arm.png';
import birdBodyUrl from './final/bird-body.png';
import clickBurstUrl from './final/click-burst.png';
import dangerVignetteUrl from './final/danger-vignette.png';
import dumbbellUrl from './final/dumbbell.png';
import meterFillUrl from './final/meter-fill.png';
import meterFrameUrl from './final/meter-frame.png';
import sweatDropUrl from './final/sweat-drop.png';
import uiPanelUrl from './final/ui-panel.png';
import { preparePlaceholderAssets } from './placeholderAssets';

export const ASSET_KEYS = {
  background: 'level-08-fitness:bg-main',
  playerBody: 'level-08-fitness:player-body',
  playerArm: 'level-08-fitness:player-arm',
  dumbbell: 'level-08-fitness:dumbbell',
  sweatDrop: 'level-08-fitness:sweat-drop',
  clickBurst: 'level-08-fitness:click-burst',
  meterFrame: 'level-08-fitness:meter-frame',
  meterFill: 'level-08-fitness:meter-fill',
  dangerVignette: 'level-08-fitness:danger-vignette',
  uiPanel: 'level-08-fitness:ui-panel',
} as const;

export const ASSET_SLOT_IDS = {
  background: 'bg-main',
  playerBody: 'player-body',
  playerArm: 'player-arm',
  dumbbell: 'dumbbell',
  sweatDrop: 'sweat-drop',
  clickBurst: 'click-burst',
  meterFrame: 'meter-frame',
  meterFill: 'meter-fill',
  dangerVignette: 'danger-vignette',
  uiPanel: 'ui-panel',
} as const;

const LEVEL_IMAGE_ASSETS = [
  [ASSET_KEYS.background, backgroundUrl],
  [ASSET_KEYS.playerBody, birdBodyUrl],
  [ASSET_KEYS.playerArm, birdArmUrl],
  [ASSET_KEYS.dumbbell, dumbbellUrl],
  [ASSET_KEYS.sweatDrop, sweatDropUrl],
  [ASSET_KEYS.clickBurst, clickBurstUrl],
  [ASSET_KEYS.meterFrame, meterFrameUrl],
  [ASSET_KEYS.meterFill, meterFillUrl],
  [ASSET_KEYS.dangerVignette, dangerVignetteUrl],
  [ASSET_KEYS.uiPanel, uiPanelUrl],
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
