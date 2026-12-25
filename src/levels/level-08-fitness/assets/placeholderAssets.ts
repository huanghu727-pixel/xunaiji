import type Phaser from 'phaser';
import { createPixelTexture, drawPixelBird, PIXEL_COLORS as C } from '../../../shared/assets/pixelArt';
import { ASSET_KEYS, SHARED_PLAYER_ASSET_KEY } from './assetCatalog';

export function preparePlaceholderAssets(scene: Phaser.Scene): void {
  createPixelTexture(scene, ASSET_KEYS.background, 160, 90, (g) => {
    g.fillStyle = C.sky; g.fillRect(0, 0, 160, 90); g.fillStyle = C.cream; g.fillRect(4, 9, 152, 77); g.fillStyle = C.ink; g.fillRect(4, 9, 152, 2); g.fillRect(4, 9, 2, 77);
    g.fillStyle = C.paperShade; g.fillRect(10, 14, 30, 22); g.fillStyle = C.salmon; g.fillRect(124, 12, 25, 19); g.fillStyle = C.olive; g.fillRect(116, 48, 28, 35); for (let x = 12; x < 150; x += 12) g.fillRect(x, 15, 1, 66);
  });
  createPixelTexture(scene, ASSET_KEYS.bench, 163, 35, (g) => { g.fillStyle = C.ink; g.fillRect(0, 5, 163, 23); g.fillRect(17, 27, 12, 8); g.fillRect(133, 27, 12, 8); g.fillStyle = C.gray; g.fillRect(2, 7, 159, 19); g.fillStyle = C.grayLight; g.fillRect(4, 9, 155, 3); g.fillStyle = C.grayDark; g.fillRect(20, 27, 8, 8); g.fillRect(136, 27, 8, 8); });
  createPixelTexture(scene, ASSET_KEYS.leg, 35, 18, (g) => { g.fillStyle = C.ink; g.fillRect(1, 2, 33, 15); g.fillStyle = C.brown; g.fillRect(3, 4, 29, 11); g.fillStyle = C.brownLight; g.fillRect(4, 5, 24, 3); g.fillStyle = C.beak; g.fillRect(28, 5, 6, 6); });
  createPixelTexture(scene, ASSET_KEYS.dumbbell, 70, 18, (g) => { g.fillStyle = C.ink; g.fillRect(3, 1, 16, 16); g.fillRect(51, 1, 16, 16); g.fillRect(17, 7, 36, 4); g.fillStyle = C.gray; g.fillRect(5, 3, 12, 12); g.fillRect(53, 3, 12, 12); g.fillStyle = C.grayLight; g.fillRect(19, 8, 32, 2); });
  createPixelTexture(scene, ASSET_KEYS.clickBurst, 40, 40, (g) => { g.strokeStyle=C.ink; g.lineWidth=2; g.strokeRect(10, 10, 20, 20); g.strokeStyle=C.teal; g.lineWidth=1; g.strokeRect(12, 12, 16, 16); g.fillStyle = C.teal; g.fillRect(18, 0, 4, 7); g.fillRect(18, 33, 4, 7); g.fillRect(0, 18, 7, 4); g.fillRect(33, 18, 7, 4); });
  createPixelTexture(scene, ASSET_KEYS.meterFrame, 90, 8, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 90, 8); g.fillStyle = C.cream; g.fillRect(1, 1, 88, 6); });
  createPixelTexture(scene, ASSET_KEYS.meterFill, 85, 5, (g) => { g.fillStyle = C.white; g.fillRect(0, 0, 85, 5); });
  createPixelTexture(scene, ASSET_KEYS.dangerVignette, 80, 45, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 80, 2); g.fillRect(0, 43, 80, 2); g.fillRect(0, 0, 2, 45); g.fillRect(78, 0, 2, 45); g.fillStyle = C.danger; g.fillRect(1, 1, 78, 1); g.fillRect(1, 43, 78, 1); g.fillRect(1, 1, 1, 43); g.fillRect(78, 1, 1, 43); });
  createPixelTexture(scene, SHARED_PLAYER_ASSET_KEY, 20, 22, (g) => drawPixelBird(g));
}