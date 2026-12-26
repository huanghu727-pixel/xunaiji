import Phaser from 'phaser';
import backgroundUrl from './final/bg-main.png';
import productCardUrl from './final/product-card.png';
import statusPanelUrl from './final/status-panel.png';
import debtIconUrl from './final/icon-debt.png';
import healthIconUrl from './final/icon-health.png';
import meterFrameUrl from './final/meter-frame.png';
import meterFillUrl from './final/meter-fill.png';
import purchaseBurstUrl from './final/purchase-burst.png';
import jacketUrl from './final/product-jacket.png';
import mugUrl from './final/product-mug.png';
import bagUrl from './final/product-bag.png';
import towelUrl from './final/product-towel.png';
import playerPlaceholderUrl from '../../../shared/assets/placeholder/wingless-bird-idle.png';
import { preparePlaceholderAssets } from './placeholderAssets';

export const SHARED_PLAYER_ASSET_KEY = 'shared:wingless-bird:player-idle';

export const ASSET_KEYS = {
  background: 'level-05-wealth:bg-main',
  productCard: 'level-05-wealth:product-card',
  statusPanel: 'level-05-wealth:status-panel',
  debtIcon: 'level-05-wealth:icon-debt',
  healthIcon: 'level-05-wealth:icon-health',
  meterFrame: 'level-05-wealth:meter-frame',
  meterFill: 'level-05-wealth:meter-fill',
  purchaseBurst: 'level-05-wealth:purchase-burst',
  productJacket: 'level-05-wealth:product-jacket',
  productMug: 'level-05-wealth:product-mug',
  productBag: 'level-05-wealth:product-bag',
  productTowel: 'level-05-wealth:product-towel',
  player: SHARED_PLAYER_ASSET_KEY,
} as const;

export const PRODUCT_ICON_KEYS = [
  ASSET_KEYS.productJacket,
  ASSET_KEYS.productMug,
  ASSET_KEYS.productBag,
  ASSET_KEYS.productTowel,
] as const;

const LEVEL_IMAGE_ASSETS = [
  [ASSET_KEYS.background, backgroundUrl],
  [ASSET_KEYS.productCard, productCardUrl],
  [ASSET_KEYS.statusPanel, statusPanelUrl],
  [ASSET_KEYS.debtIcon, debtIconUrl],
  [ASSET_KEYS.healthIcon, healthIconUrl],
  [ASSET_KEYS.meterFrame, meterFrameUrl],
  [ASSET_KEYS.meterFill, meterFillUrl],
  [ASSET_KEYS.purchaseBurst, purchaseBurstUrl],
  [ASSET_KEYS.productJacket, jacketUrl],
  [ASSET_KEYS.productMug, mugUrl],
  [ASSET_KEYS.productBag, bagUrl],
  [ASSET_KEYS.productTowel, towelUrl],
  [ASSET_KEYS.player, playerPlaceholderUrl],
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
