import type Phaser from 'phaser';
import { createPixelTexture, drawPixelBird, PIXEL_COLORS as C } from '../../../shared/assets/pixelArt';
import { ASSET_KEYS, SHARED_PLAYER_ASSET_KEY } from './assetCatalog';

export function preparePlaceholderAssets(scene: Phaser.Scene): void {
  createPixelTexture(scene, ASSET_KEYS.background, 160, 90, (g) => {
    g.fillStyle = C.sky; g.fillRect(0, 0, 160, 90);
    g.fillStyle = C.paper; g.fillRect(8, 8, 18, 3); g.fillRect(11, 5, 11, 3); g.fillRect(116, 14, 24, 3); g.fillRect(122, 11, 12, 3);
    g.fillStyle = C.cream; g.fillRect(4, 32, 32, 34); g.fillRect(48, 24, 34, 42); g.fillRect(119, 28, 28, 38);
    g.fillStyle = C.salmon; g.fillRect(2, 38, 19, 28); g.fillRect(101, 35, 18, 31); g.fillRect(143, 42, 14, 24);
    g.fillStyle = C.ink; g.fillRect(4, 32, 32, 2); g.fillRect(48, 24, 34, 2); g.fillRect(119, 28, 28, 2); g.fillRect(2, 38, 2, 28); g.fillRect(101, 35, 2, 31);
    g.fillStyle = C.paperShade; g.fillRect(8, 41, 24, 3); g.fillRect(53, 33, 24, 3); g.fillRect(124, 37, 18, 3);
    for (let y = 48; y < 64; y += 8) for (let x = 7; x < 32; x += 7) { g.fillStyle = C.ink; g.fillRect(x, y, 4, 5); g.fillStyle = C.sky; g.fillRect(x + 1, y + 1, 2, 3); }
    for (let y = 37; y < 62; y += 8) for (let x = 53; x < 80; x += 7) { g.fillStyle = C.ink; g.fillRect(x, y, 4, 5); g.fillStyle = C.sky; g.fillRect(x + 1, y + 1, 2, 3); }
    for (let y = 44; y < 63; y += 8) for (let x = 124; x < 144; x += 7) { g.fillStyle = C.ink; g.fillRect(x, y, 4, 5); g.fillStyle = C.paper; g.fillRect(x + 1, y + 1, 2, 3); }
    g.fillStyle = C.brownDark; g.fillRect(44, 56, 3, 14); g.fillRect(65, 53, 3, 17);
    g.fillStyle = C.olive; g.fillRect(38, 45, 16, 14); g.fillRect(42, 40, 11, 9); g.fillRect(59, 43, 17, 15); g.fillRect(65, 37, 10, 10);
    g.fillStyle = C.green; g.fillRect(40, 47, 7, 7); g.fillRect(63, 45, 8, 7);
    g.fillStyle = C.grayLight; g.fillRect(0, 66, 160, 12); g.fillStyle = C.ink; g.fillRect(0, 65, 160, 2); g.fillRect(0, 78, 160, 2);
  });

  createPixelTexture(scene, ASSET_KEYS.ground, 160, 13, (g) => {
    g.fillStyle = C.ink; g.fillRect(0, 0, 160, 13); g.fillStyle = C.grayLight; g.fillRect(0, 1, 160, 11); g.fillStyle = C.paper; g.fillRect(0, 1, 160, 2);
    g.fillStyle = C.gray; for (let x = 0; x < 160; x += 20) g.fillRect(x, 4, 1, 8);
  });

  createPixelTexture(scene, ASSET_KEYS.lowObstacle, 20, 18, (g) => {
    g.fillStyle = C.ink; g.fillRect(0, 0, 20, 18); g.fillStyle = C.salmon; g.fillRect(1, 1, 18, 16);
    g.fillStyle = C.cream; g.fillRect(3, 4, 14, 2); g.fillRect(3, 10, 14, 2); g.fillStyle = C.salmonDark; g.fillRect(15, 2, 3, 14);
  });

  createPixelTexture(scene, ASSET_KEYS.highObstacle, 24, 99, (g) => {
    g.fillStyle = C.ink; g.fillRect(0, 0, 24, 99); g.fillStyle = C.gray; g.fillRect(1, 1, 22, 97);
    g.fillStyle = C.grayLight; g.fillRect(2, 2, 20, 3); g.fillStyle = C.grayDark;
    for (let y = 9; y < 96; y += 12) { g.fillRect(2, y, 20, 1); g.fillRect((y / 12) % 2 === 0 ? 8 : 15, y, 1, 11); }
  });

  createPixelTexture(scene, ASSET_KEYS.goalFlag, 23, 40, (g) => {
    g.fillStyle = C.ink; g.fillRect(4, 2, 3, 36); g.fillStyle = C.white; g.fillRect(5, 3, 1, 34);
    g.fillStyle = C.ink; g.fillRect(7, 4, 15, 10); g.fillStyle = C.salmon; g.fillRect(8, 5, 13, 8); g.fillStyle = C.salmonDark; g.fillRect(8, 11, 13, 2);
    g.fillStyle = C.ink; g.fillRect(1, 37, 10, 3);
  });

  createPixelTexture(scene, ASSET_KEYS.scarIcon, 6, 6, (g) => {
    g.fillStyle = C.ink; g.fillRect(0, 0, 6, 6); g.fillStyle = C.danger; g.fillRect(1, 1, 1, 1); g.fillRect(2, 2, 2, 2); g.fillRect(4, 1, 1, 1); g.fillRect(1, 4, 1, 1); g.fillRect(4, 4, 1, 1);
  });

  createPixelTexture(scene, SHARED_PLAYER_ASSET_KEY, 20, 22, (g) => drawPixelBird(g));
}