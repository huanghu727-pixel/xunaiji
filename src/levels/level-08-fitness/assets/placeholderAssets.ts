import type Phaser from 'phaser';
import { createPixelTexture, PIXEL_COLORS as C } from '../../../shared/assets/pixelArt';
import { ASSET_KEYS } from './assetCatalog';

export function preparePlaceholderAssets(scene: Phaser.Scene): void {
  createPixelTexture(scene, ASSET_KEYS.background, 160, 90, (g) => {
    g.fillStyle = C.sky;
    g.fillRect(0, 0, 160, 90);
    g.fillStyle = C.cream;
    g.fillRect(4, 9, 152, 77);
    g.fillStyle = C.ink;
    g.fillRect(4, 9, 152, 2);
    g.fillRect(4, 9, 2, 77);
    g.fillStyle = C.paperShade;
    g.fillRect(10, 14, 30, 22);
    g.fillStyle = C.salmon;
    g.fillRect(124, 12, 25, 19);
  });
  createPixelTexture(scene, ASSET_KEYS.playerBody, 45, 51, (g) => {
    g.fillStyle = C.ink;
    g.fillRect(9, 2, 27, 5);
    g.fillRect(5, 7, 35, 40);
    g.fillRect(2, 28, 18, 18);
    g.fillStyle = C.brown;
    g.fillRect(8, 7, 29, 34);
    g.fillRect(4, 31, 16, 14);
    g.fillStyle = C.beak;
    g.fillRect(1, 33, 12, 7);
    g.fillStyle = C.red;
    g.fillRect(9, 7, 10, 3);
  });
  createPixelTexture(scene, ASSET_KEYS.playerArm, 12, 24, (g) => {
    g.fillStyle = C.ink;
    g.fillRect(3, 1, 7, 4);
    g.fillRect(2, 4, 9, 19);
    g.fillStyle = C.beak;
    g.fillRect(4, 2, 5, 4);
    g.fillStyle = C.brown;
    g.fillRect(4, 6, 5, 15);
    g.fillStyle = C.brownLight;
    g.fillRect(4, 7, 2, 12);
  });
  createPixelTexture(scene, ASSET_KEYS.dumbbell, 75, 23, (g) => {
    g.fillStyle = C.ink;
    g.fillRect(1, 2, 20, 19);
    g.fillRect(54, 2, 20, 19);
    g.fillRect(21, 9, 33, 5);
    g.fillStyle = C.gray;
    g.fillRect(5, 5, 12, 13);
    g.fillRect(58, 5, 12, 13);
    g.fillStyle = C.grayLight;
    g.fillRect(23, 10, 29, 3);
  });
  createPixelTexture(scene, ASSET_KEYS.sweatDrop, 4, 8, (g) => {
    g.fillStyle = C.ink;
    g.fillRect(1, 0, 2, 2);
    g.fillRect(0, 2, 4, 5);
    g.fillStyle = C.blue;
    g.fillRect(1, 2, 2, 5);
  });
  createPixelTexture(scene, ASSET_KEYS.clickBurst, 40, 40, (g) => {
    g.strokeStyle = C.ink;
    g.lineWidth = 2;
    g.strokeRect(10, 10, 20, 20);
    g.fillStyle = C.teal;
    g.fillRect(18, 0, 4, 7);
    g.fillRect(18, 33, 4, 7);
    g.fillRect(0, 18, 7, 4);
    g.fillRect(33, 18, 7, 4);
  });
  createPixelTexture(scene, ASSET_KEYS.meterFrame, 90, 8, (g) => {
    g.fillStyle = C.ink;
    g.fillRect(0, 0, 90, 8);
    g.fillStyle = C.cream;
    g.fillRect(1, 1, 88, 6);
  });
  createPixelTexture(scene, ASSET_KEYS.meterFill, 85, 5, (g) => {
    g.fillStyle = C.white;
    g.fillRect(0, 0, 85, 5);
  });
  createPixelTexture(scene, ASSET_KEYS.dangerVignette, 80, 45, (g) => {
    g.fillStyle = C.danger;
    g.fillRect(0, 0, 80, 2);
    g.fillRect(0, 43, 80, 2);
    g.fillRect(0, 0, 2, 45);
    g.fillRect(78, 0, 2, 45);
  });
  createPixelTexture(scene, ASSET_KEYS.uiPanel, 95, 28, (g) => {
    g.fillStyle = C.ink;
    g.fillRect(0, 0, 95, 28);
    g.fillStyle = C.brownDark;
    g.fillRect(3, 3, 89, 22);
    g.fillStyle = C.amber;
    g.fillRect(6, 6, 8, 3);
  });
}
