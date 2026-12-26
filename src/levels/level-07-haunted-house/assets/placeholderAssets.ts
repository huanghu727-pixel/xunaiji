import type Phaser from 'phaser';
import { createPixelTexture, PIXEL_COLORS as C } from '../../../shared/assets/pixelArt';
import { ASSET_KEYS } from './assetCatalog';

export function preparePlaceholderAssets(scene: Phaser.Scene): void {
  createPixelTexture(scene, ASSET_KEYS.ceiling, 160, 45, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 160, 45); g.fillStyle = C.brownDark; g.fillRect(0, 0, 160, 42); g.fillStyle = C.inkSoft; for (let y = 4; y < 42; y += 7) g.fillRect(0, y, 160, 1); });
  createPixelTexture(scene, ASSET_KEYS.floor, 160, 45, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 160, 45); g.fillStyle = C.grayDark; g.fillRect(0, 0, 160, 43); g.fillStyle = C.gray; for (let y = 5; y < 44; y += 6) g.fillRect(0, y, 160, 1); });
  createPixelTexture(scene, ASSET_KEYS.wallSlice, 720, 720, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 720, 720); g.fillStyle = C.brownDark; g.fillRect(4, 0, 712, 720); g.fillStyle = C.grayDark; g.fillRect(28, 24, 160, 672); g.fillStyle = C.brown; g.fillRect(40, 36, 136, 648); g.fillStyle = C.beakShade; for (let y = 70; y < 680; y += 92) g.fillRect(82, y, 52, 8); });
  createPixelTexture(scene, ASSET_KEYS.exitWall, 720, 720, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 720, 720); g.fillStyle = C.teal; g.fillRect(16, 16, 688, 688); g.fillStyle = C.cream; g.fillRect(220, 40, 280, 640); g.fillStyle = C.teal; g.fillRect(236, 56, 248, 608); });
  createPixelTexture(scene, ASSET_KEYS.ghost, 35, 45, (g) => { g.fillStyle = C.ink; g.fillRect(7, 3, 21, 25); g.fillRect(4, 8, 27, 18); g.fillRect(8, 26, 19, 12); g.fillRect(8, 38, 5, 7); g.fillRect(17, 38, 4, 7); g.fillRect(24, 38, 5, 7); g.fillStyle = C.paper; g.fillRect(9, 5, 17, 23); g.fillRect(6, 10, 23, 14); g.fillRect(10, 26, 15, 10); g.fillStyle = C.ink; g.fillRect(12, 12, 3, 4); g.fillRect(20, 12, 3, 4); g.fillRect(14, 21, 8, 2); });
  createPixelTexture(scene, ASSET_KEYS.dangerVignette, 80, 45, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 80, 2); g.fillRect(0, 43, 80, 2); g.fillRect(0, 0, 2, 45); g.fillRect(78, 0, 2, 45); g.fillStyle = C.danger; g.fillRect(1, 1, 78, 1); g.fillRect(1, 43, 78, 1); g.fillRect(1, 1, 1, 43); g.fillRect(78, 1, 1, 43); });
}
