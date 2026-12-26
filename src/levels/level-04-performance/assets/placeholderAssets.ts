import type Phaser from 'phaser';
import { createPixelTexture, drawPixelBird, PIXEL_COLORS as C } from '../../../shared/assets/pixelArt';
import { ASSET_KEYS, SHARED_PLAYER_ASSET_KEY } from './assetCatalog';

export function preparePlaceholderAssets(scene: Phaser.Scene): void {
  createPixelTexture(scene, ASSET_KEYS.background, 160, 90, (g) => {
    g.fillStyle = C.sky; g.fillRect(0, 0, 160, 90); g.fillStyle = C.cream; g.fillRect(5, 9, 150, 77);
    g.fillStyle = C.ink; g.fillRect(5, 9, 150, 2); g.fillRect(5, 9, 2, 77); g.fillStyle = C.paperShade; g.fillRect(11, 13, 31, 23); g.fillStyle = C.salmon; g.fillRect(124, 12, 24, 20); g.fillStyle = C.olive; g.fillRect(116, 70, 33, 12);
    for (let x = 13; x < 150; x += 15) { g.fillStyle = C.paperShade; g.fillRect(x, 15, 1, 66); }
  });
  createPixelTexture(scene, ASSET_KEYS.sheet, 95, 4, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 95, 4); g.fillStyle = C.paper; g.fillRect(1, 1, 93, 2); g.fillStyle = C.salmon; g.fillRect(4, 1, 9, 1); });
  createPixelTexture(scene, ASSET_KEYS.safetyLine, 110, 3, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 110, 3); g.fillStyle = C.salmon; for (let x = 1; x < 110; x += 7) g.fillRect(x, 1, 4, 1); });
  createPixelTexture(scene, ASSET_KEYS.workButton, 65, 30, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 65, 30); g.fillStyle = C.teal; g.fillRect(2, 2, 61, 26); g.fillStyle = C.paper; g.fillRect(14, 10, 37, 10); });
  createPixelTexture(scene, ASSET_KEYS.hudPanel, 100, 28, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 100, 28); g.fillStyle = C.brownDark; g.fillRect(3, 3, 94, 22); g.fillStyle = C.amber; g.fillRect(6, 6, 8, 3); });
  createPixelTexture(scene, SHARED_PLAYER_ASSET_KEY, 20, 22, (g) => drawPixelBird(g));
}
