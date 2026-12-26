import type Phaser from 'phaser';
import { createPixelTexture, drawPixelBird, PIXEL_COLORS as C } from '../../../shared/assets/pixelArt';
import { ASSET_KEYS, SHARED_PLAYER_ASSET_KEY } from './assetCatalog';

export function preparePlaceholderAssets(scene: Phaser.Scene): void {
  createPixelTexture(scene, ASSET_KEYS.background, 160, 90, (g) => {
    g.fillStyle = C.sky; g.fillRect(0, 0, 160, 90); g.fillStyle = C.cream; g.fillRect(0, 66, 160, 24); g.fillStyle = C.grayLight; g.fillRect(0, 79, 160, 11);
    g.fillStyle = C.salmon; g.fillRect(2, 31, 22, 39); g.fillStyle = C.cream; g.fillRect(24, 20, 23, 50); g.fillStyle = C.salmon; g.fillRect(127, 28, 18, 42);
    g.fillStyle = C.ink; g.fillRect(2, 30, 22, 2); g.fillRect(24, 19, 23, 2); g.fillRect(127, 27, 18, 2);
    for (let y = 38; y < 64; y += 9) { g.fillRect(6, y, 5, 6); g.fillRect(37, y - 4, 5, 6); g.fillRect(131, y, 5, 6); g.fillStyle = C.sky; g.fillRect(7, y + 1, 3, 4); g.fillRect(38, y - 3, 3, 4); g.fillRect(132, y + 1, 3, 4); g.fillStyle = C.ink; }
    g.fillStyle = C.brownDark; g.fillRect(112, 55, 3, 15); g.fillStyle = C.olive; g.fillRect(103, 45, 20, 14); g.fillRect(110, 39, 11, 9); g.fillStyle = C.green; g.fillRect(106, 47, 9, 7);
    g.fillStyle = C.ink; g.fillRect(0, 78, 160, 2);
  });

  createPixelTexture(scene, ASSET_KEYS.storyBook, 205, 95, (g) => {
    g.fillStyle = C.ink; g.fillRect(0, 0, 205, 95); g.fillStyle = C.brown; g.fillRect(2, 2, 201, 91); g.fillStyle = C.paper; g.fillRect(7, 7, 191, 81);
    g.fillStyle = C.paperShade; g.fillRect(101, 8, 2, 79); g.fillStyle = C.paperShade; for (let y = 24; y < 78; y += 10) { g.fillRect(15, y, 79, 1); g.fillRect(110, y, 76, 1); }
    g.fillStyle = C.salmon; g.fillRect(8, 8, 18, 3); g.fillRect(8, 8, 3, 18); g.fillStyle = C.salmonDark; g.fillRect(12, 60, 48, 3);
  });

  createPixelTexture(scene, ASSET_KEYS.questionCard, 225, 25, (g) => {
    g.fillStyle = C.ink; g.fillRect(0, 0, 225, 25); g.fillStyle = C.paper; g.fillRect(2, 2, 221, 21); g.fillStyle = C.teal; g.fillRect(6, 8, 4, 9);
  });

  createPixelTexture(scene, ASSET_KEYS.optionCard, 95, 33, (g) => {
    g.fillStyle = C.ink; g.fillRect(0, 0, 95, 33); g.fillStyle = C.paper; g.fillRect(2, 2, 91, 29); g.fillStyle = C.teal; g.fillRect(5, 5, 3, 23); g.fillStyle = C.paperShade; g.fillRect(11, 5, 78, 23);
  });

  createPixelTexture(scene, ASSET_KEYS.scarIcon, 6, 6, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 6, 6); g.fillStyle = C.danger; g.fillRect(1, 1, 1, 1); g.fillRect(2, 2, 2, 2); g.fillRect(4, 1, 1, 1); g.fillRect(1, 4, 1, 1); g.fillRect(4, 4, 1, 1); });
  createPixelTexture(scene, SHARED_PLAYER_ASSET_KEY, 20, 22, (g) => drawPixelBird(g));
}