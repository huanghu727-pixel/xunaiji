import type Phaser from 'phaser';
import { preparePlaceholderAssets } from './placeholderAssets';

export const SHARED_PLAYER_ASSET_KEY = 'shared:wingless-bird:player-idle';

export const ASSET_KEYS = {
  background: 'level-05-wealth:bg-main',
  productCard: 'level-05-wealth:product-card',
  statusPanel: 'level-05-wealth:status-panel',
  debtIcon: 'level-05-wealth:icon-debt',
  lifeIcon: 'level-05-wealth:icon-life',
  meterFrame: 'level-05-wealth:meter-frame',
  meterFill: 'level-05-wealth:meter-fill',
  purchaseBurst: 'level-05-wealth:purchase-burst',
  player: SHARED_PLAYER_ASSET_KEY,
} as const;

export const ASSET_SLOT_IDS = {
  background: 'bg-main',
  productCard: 'product-card',
  statusPanel: 'status-panel',
  debtIcon: 'icon-debt',
  lifeIcon: 'icon-life',
  meterFrame: 'meter-frame',
  meterFill: 'meter-fill',
  purchaseBurst: 'purchase-burst',
  player: 'player-shared-idle',
} as const;

export function prepareLevelAssets(scene: Phaser.Scene): void {
  preparePlaceholderAssets(scene);
}