import Phaser from 'phaser';
import backgroundUrl from './final/bg-main.png';
import workButtonUrl from './final/button-work.png';
import fileSheetUrl from './final/file-sheet.png';
import safetyLineUrl from './final/safety-line.png';
import hudPanelUrl from './final/ui-hud-panel.png';
import workerPlaceholderUrl from '../../../shared/assets/placeholder/wingless-bird-idle.png';
import { preparePlaceholderAssets } from './placeholderAssets';

export const SHARED_PLAYER_ASSET_KEY = 'shared:wingless-bird:player-idle';

export const ASSET_KEYS = {
  background: 'level-04-performance:bg-main',
  sheet: 'level-04-performance:file-sheet',
  safetyLine: 'level-04-performance:safety-line',
  workButton: 'level-04-performance:button-work',
  hudPanel: 'level-04-performance:ui-hud-panel',
  worker: SHARED_PLAYER_ASSET_KEY,
} as const;

export const ASSET_SLOT_IDS = {
  background: 'bg-main',
  sheet: 'file-sheet',
  safetyLine: 'safety-line',
  workButton: 'button-work',
  hudPanel: 'ui-hud-panel',
  worker: 'player-shared-idle',
} as const;

const LEVEL_IMAGE_ASSETS = [
  [ASSET_KEYS.background, backgroundUrl],
  [ASSET_KEYS.sheet, fileSheetUrl],
  [ASSET_KEYS.safetyLine, safetyLineUrl],
  [ASSET_KEYS.workButton, workButtonUrl],
  [ASSET_KEYS.hudPanel, hudPanelUrl],
  [ASSET_KEYS.worker, workerPlaceholderUrl],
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
