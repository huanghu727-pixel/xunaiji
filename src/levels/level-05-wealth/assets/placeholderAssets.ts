import type Phaser from 'phaser';
import { createPixelTexture, drawPixelBird, PIXEL_COLORS as C } from '../../../shared/assets/pixelArt';
import {
  ASSET_KEYS,
  PRODUCT_ICON_KEYS,
  SHARED_PLAYER_ASSET_KEY,
} from './assetCatalog';

export function preparePlaceholderAssets(scene: Phaser.Scene): void {
  createPixelTexture(scene, ASSET_KEYS.background, 160, 90, (g) => {
    g.fillStyle = C.sky; g.fillRect(0, 0, 160, 90);
    g.fillStyle = C.cream; g.fillRect(0, 8, 92, 82); g.fillStyle = C.paperShade; g.fillRect(96, 8, 64, 82);
    g.fillStyle = C.brownDark; g.fillRect(6, 12, 80, 74); g.fillStyle = C.paper; g.fillRect(10, 16, 72, 66);
  });
  createPixelTexture(scene, ASSET_KEYS.productCard, 63, 38, (g) => {
    g.fillStyle = C.ink; g.fillRect(0, 0, 63, 38); g.fillStyle = C.paper; g.fillRect(2, 2, 59, 34);
    g.fillStyle = C.paperShade; g.fillRect(5, 27, 53, 6);
  });
  PRODUCT_ICON_KEYS.forEach((key, index) => {
    createPixelTexture(scene, key, 24, 22, (g) => {
      g.fillStyle = C.ink; g.fillRect(1, 1, 22, 20);
      g.fillStyle = [C.salmon, C.blue, C.olive, C.amber][index] ?? C.cream;
      g.fillRect(3, 3, 18, 16); g.fillStyle = C.paper; g.fillRect(7, 7, 10, 8);
    });
  });
  createPixelTexture(scene, ASSET_KEYS.statusPanel, 98, 125, (g) => {
    g.fillStyle = C.ink; g.fillRect(0, 0, 98, 125); g.fillStyle = C.paper; g.fillRect(2, 2, 94, 121);
    g.fillStyle = C.paperShade; g.fillRect(6, 30, 86, 82);
  });
  createPixelTexture(scene, ASSET_KEYS.debtIcon, 11, 11, (g) => {
    g.fillStyle = C.ink; g.fillRect(1, 2, 9, 7); g.fillStyle = C.salmon; g.fillRect(2, 3, 7, 5);
    g.fillStyle = C.ink; g.fillRect(3, 4, 4, 1);
  });
  createPixelTexture(scene, ASSET_KEYS.healthIcon, 11, 11, (g) => {
    g.fillStyle = C.ink; g.fillRect(1, 2, 3, 3); g.fillRect(7, 2, 3, 3); g.fillRect(1, 4, 9, 3);
    g.fillRect(2, 7, 7, 2); g.fillRect(4, 9, 3, 1); g.fillStyle = C.salmon; g.fillRect(3, 3, 1, 2); g.fillRect(7, 3, 1, 2);
  });
  createPixelTexture(scene, ASSET_KEYS.meterFrame, 80, 7, (g) => {
    g.fillStyle = C.ink; g.fillRect(0, 0, 80, 7); g.fillStyle = C.cream; g.fillRect(1, 1, 78, 5);
  });
  createPixelTexture(scene, ASSET_KEYS.meterFill, 75, 4, (g) => {
    g.fillStyle = C.white; g.fillRect(0, 0, 75, 4);
  });
  createPixelTexture(scene, ASSET_KEYS.purchaseBurst, 38, 38, (g) => {
    g.strokeStyle = C.ink; g.lineWidth = 2; g.strokeRect(9, 9, 19, 19);
    g.fillStyle = C.amber; g.fillRect(17, 0, 3, 7); g.fillRect(17, 31, 3, 7);
    g.fillRect(0, 17, 7, 3); g.fillRect(31, 17, 7, 3);
  });
  createPixelTexture(scene, SHARED_PLAYER_ASSET_KEY, 20, 22, (g) => drawPixelBird(g));
}
