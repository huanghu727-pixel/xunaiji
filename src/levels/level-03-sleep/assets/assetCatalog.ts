import type Phaser from 'phaser';
import { preparePlaceholderAssets } from './placeholderAssets';

export const SHARED_HEAD_ASSET_KEY = 'shared:wingless-bird:head';

export const ASSET_KEYS = {
  background: 'level-03-sleep:bg-main',
  playerHead: SHARED_HEAD_ASSET_KEY,
  eyeOpen: 'level-03-sleep:eye-open',
  upperLid: 'level-03-sleep:eyelid-upper',
  lowerLid: 'level-03-sleep:eyelid-lower',
  darkCircle: 'level-03-sleep:dark-circle',
  clickBurst: 'level-03-sleep:click-burst',
} as const;

export const ASSET_SLOT_IDS = {
  background: 'bg-main',
  playerHead: 'player-head-shared',
  eyeOpen: 'eye-open',
  upperLid: 'eyelid-upper',
  lowerLid: 'eyelid-lower',
  darkCircle: 'dark-circle',
  clickBurst: 'click-burst',
} as const;

export function prepareLevelAssets(scene: Phaser.Scene): void {
  preparePlaceholderAssets(scene);
}