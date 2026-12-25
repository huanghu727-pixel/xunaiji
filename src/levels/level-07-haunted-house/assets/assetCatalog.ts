import type Phaser from 'phaser';
import { preparePlaceholderAssets } from './placeholderAssets';

export const ASSET_KEYS = {
  ceiling: 'level-07-haunted-house:ceiling',
  floor: 'level-07-haunted-house:floor',
  wallSlice: 'level-07-haunted-house:wall-slice',
  exitWall: 'level-07-haunted-house:exit-wall',
  ghost: 'level-07-haunted-house:ghost',
  dangerVignette: 'level-07-haunted-house:danger-vignette',
} as const;

export const ASSET_SLOT_IDS = {
  ceiling: 'ceiling',
  floor: 'floor',
  wallSlice: 'wall-slice',
  exitWall: 'exit-wall',
  ghost: 'ghost',
  dangerVignette: 'danger-vignette',
} as const;

export function prepareLevelAssets(scene: Phaser.Scene): void {
  preparePlaceholderAssets(scene);
}