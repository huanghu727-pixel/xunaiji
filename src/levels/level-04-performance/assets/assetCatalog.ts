import type Phaser from 'phaser';
import { preparePlaceholderAssets } from './placeholderAssets';

export const ASSET_KEYS = {
  background: 'level-04-performance:bg-main',
  sheet: 'level-04-performance:file-sheet',
  safeBand: 'level-04-performance:safe-band',
  dangerLine: 'level-04-performance:danger-line',
  addButton: 'level-04-performance:button-add',
  removeButton: 'level-04-performance:button-remove',
} as const;

export const ASSET_SLOT_IDS = {
  background: 'bg-main',
  sheet: 'file-sheet',
  safeBand: 'safe-band',
  dangerLine: 'danger-line',
  addButton: 'button-add',
  removeButton: 'button-remove',
} as const;

export function prepareLevelAssets(scene: Phaser.Scene): void {
  preparePlaceholderAssets(scene);
}