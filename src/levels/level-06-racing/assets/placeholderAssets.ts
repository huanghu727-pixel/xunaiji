import type Phaser from 'phaser';
import { createPixelTexture, PIXEL_COLORS as C } from '../../../shared/assets/pixelArt';
import { ASSET_KEYS } from './assetCatalog';

export function preparePlaceholderAssets(scene: Phaser.Scene): void {
  createPixelTexture(scene, ASSET_KEYS.background, 160, 90, (g) => {
    g.fillStyle = C.sky; g.fillRect(0, 0, 160, 90); g.fillStyle = C.cream; g.fillRect(0, 0, 50, 90); g.fillRect(110, 0, 50, 90);
    g.fillStyle = C.salmon; g.fillRect(4, 14, 32, 56); g.fillRect(120, 17, 30, 53); g.fillStyle = C.paperShade; g.fillRect(9, 20, 22, 50); g.fillRect(125, 23, 20, 47);
    g.fillStyle = C.ink; g.fillRect(4, 13, 32, 1); g.fillRect(120, 16, 30, 1); for (let y = 26; y < 64; y += 10) { g.fillRect(13, y, 6, 5); g.fillRect(129, y, 6, 5); }
    g.fillStyle = C.olive; g.fillRect(38, 45, 10, 21); g.fillRect(34, 39, 18, 12); g.fillStyle = C.brownDark; g.fillRect(42, 58, 2, 8);
  });
  createPixelTexture(scene, ASSET_KEYS.banner, 160, 25, (g) => {
    g.strokeStyle = C.ink; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 8); g.lineTo(160, 14); g.stroke();
    for (let x = 8; x < 156; x += 16) {
      g.fillStyle = x % 32 === 0 ? C.salmon : C.amber;
      g.fillRect(x, 9, 7, 7);
    }
  });
  createPixelTexture(scene, ASSET_KEYS.roadSegment, 120, 8, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 120, 8); g.fillStyle = C.salmon; g.fillRect(0, 0, 8, 4); g.fillRect(111, 4, 9, 4); g.fillStyle = C.cream; g.fillRect(0, 4, 8, 4); g.fillRect(111, 0, 9, 4); g.fillStyle = C.grayDark; g.fillRect(8, 0, 104, 8); });
  createPixelTexture(scene, ASSET_KEYS.laneMark, 2, 19, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 2, 19); g.fillStyle = C.cream; g.fillRect(0, 1, 1, 17); });
  createPixelTexture(scene, ASSET_KEYS.playerCar, 19, 33, (g) => { g.fillStyle = C.ink; g.fillRect(1, 1, 17, 31); g.fillStyle = C.teal; g.fillRect(3, 3, 13, 27); g.fillStyle = C.cream; g.fillRect(5, 6, 9, 9); g.fillStyle = C.blue; g.fillRect(6, 7, 7, 7); g.fillStyle = C.amber; g.fillRect(3, 2, 3, 2); g.fillRect(13, 2, 3, 2); });
  createPixelTexture(scene, ASSET_KEYS.trafficCar, 17, 30, (g) => { g.fillStyle = C.ink; g.fillRect(1, 1, 15, 28); g.fillStyle = C.salmon; g.fillRect(3, 3, 11, 24); g.fillStyle = C.cream; g.fillRect(5, 6, 7, 8); g.fillStyle = C.brownDark; g.fillRect(6, 7, 5, 6); });
  createPixelTexture(scene, ASSET_KEYS.finishLine, 120, 15, (g) => { g.fillStyle = C.ink; g.fillRect(0, 0, 120, 15); for (let x = 0; x < 120; x += 6) { g.fillStyle = (x / 6) % 2 === 0 ? C.white : C.ink; g.fillRect(x, 2, 5, 5); g.fillStyle = (x / 6) % 2 === 0 ? C.ink : C.white; g.fillRect(x, 8, 5, 5); } });
  createPixelTexture(scene, ASSET_KEYS.collisionFlash, 45, 45, (g) => { g.fillStyle = C.ink; g.fillRect(8, 6, 29, 32); g.fillStyle = C.amber; g.fillRect(11, 9, 23, 26); g.fillStyle = C.white; g.fillRect(19, 13, 7, 18); g.fillRect(14, 19, 17, 6); });
}
