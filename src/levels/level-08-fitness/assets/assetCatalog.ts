import type Phaser from 'phaser';
import { preparePlaceholderAssets } from './placeholderAssets';

export const SHARED_PLAYER_ASSET_KEY = 'shared:wingless-bird:player-idle';

export const ASSET_KEYS = {
  background: 'level-08-fitness:bg-main',
  bench: 'level-08-fitness:bench',
  leg: 'level-08-fitness:leg',
  dumbbell: 'level-08-fitness:dumbbell',
  clickBurst: 'level-08-fitness:click-burst',
  meterFrame: 'level-08-fitness:meter-frame',
  meterFill: 'level-08-fitness:meter-fill',
  dangerVignette: 'level-08-fitness:danger-vignette',
  player: SHARED_PLAYER_ASSET_KEY,
} as const;

export const ASSET_SLOT_IDS = {
  background: 'bg-main',
  bench: 'bench',
  leg: 'leg',
  dumbbell: 'dumbbell',
  clickBurst: 'click-burst',
  meterFrame: 'meter-frame',
  meterFill: 'meter-fill',
  dangerVignette: 'danger-vignette',
  player: 'player-shared-idle',
} as const;

export function prepareLevelAssets(scene: Phaser.Scene): void {
  preparePlaceholderAssets(scene);
}