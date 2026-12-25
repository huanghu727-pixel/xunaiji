import type Phaser from 'phaser';
import { createPixelTexture, drawPixelBird, PIXEL_COLORS as C } from '../../../shared/assets/pixelArt';
import { ASSET_KEYS, SHARED_PLAYER_ASSET_KEY } from './assetCatalog';

export function preparePlaceholderAssets(scene: Phaser.Scene): void {
  createPixelTexture(scene, ASSET_KEYS.background, 160, 90, (g) => {
    g.fillStyle = C.sky; g.fillRect(0, 0, 160, 90); g.fillStyle = C.ink; g.fillRect(3, 9, 92, 77); g.fillRect(97, 9, 60, 77); g.fillStyle = C.cream; g.fillRect(4, 10, 90, 75); g.fillStyle = C.paperShade; g.fillRect(98, 10, 58, 75);
    g.fillStyle = C.salmon; g.fillRect(6, 12, 26, 15); g.fillStyle = C.olive; g.fillRect(130, 11, 22, 20); for (let y = 30; y < 80; y += 14) { g.fillStyle = C.paperShade; g.fillRect(8, y, 82, 1); g.fillStyle = C.cream; g.fillRect(103, y, 48, 1); }
  });
  createPixelTexture(scene, ASSET_KEYS.productCard, 63, 38, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 63, 38); g.fillStyle = C.paper; g.fillRect(2, 2, 59, 34); g.fillStyle = C.salmon; g.fillRect(5, 6, 18, 21); g.fillStyle = C.cream; g.fillRect(8, 10, 12, 12); g.fillStyle = C.ink; g.fillRect(8, 23, 12, 2); });
  createPixelTexture(scene, ASSET_KEYS.statusPanel, 98, 125, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 98, 125); g.fillStyle = C.paper; g.fillRect(2, 2, 94, 121); g.fillStyle = C.paperShade; g.fillRect(6, 30, 86, 82); });
  createPixelTexture(scene, ASSET_KEYS.debtIcon, 11, 11, (g) => { g.fillStyle = C.ink; g.fillRect(1, 2, 9, 7); g.fillStyle = C.salmon; g.fillRect(2, 3, 7, 5); g.fillStyle = C.ink; g.fillRect(3, 4, 4, 1); });
  createPixelTexture(scene, ASSET_KEYS.lifeIcon, 11, 11, (g) => { g.fillStyle = C.ink; g.fillRect(2, 1, 7, 2); g.fillRect(1, 3, 9, 4); g.fillRect(2, 7, 7, 2); g.fillRect(4, 9, 3, 1); g.fillStyle = C.teal; g.fillRect(3, 3, 5, 4); g.fillRect(4, 7, 3, 1); });
  createPixelTexture(scene, ASSET_KEYS.meterFrame, 80, 7, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 80, 7); g.fillStyle = C.cream; g.fillRect(1, 1, 78, 5); });
  createPixelTexture(scene, ASSET_KEYS.meterFill, 75, 4, (g) => { g.fillStyle = C.white; g.fillRect(0, 0, 75, 4); });
  createPixelTexture(scene, ASSET_KEYS.purchaseBurst, 38, 38, (g) => { g.strokeStyle=C.ink; g.lineWidth=2; g.strokeRect(9, 9, 19, 19); g.strokeStyle=C.amber; g.lineWidth=1; g.strokeRect(12, 12, 13, 13); g.fillStyle = C.amber; g.fillRect(17, 0, 3, 7); g.fillRect(17, 31, 3, 7); g.fillRect(0, 17, 7, 3); g.fillRect(31, 17, 7, 3); });
  createPixelTexture(scene, SHARED_PLAYER_ASSET_KEY, 20, 22, (g) => drawPixelBird(g));
}