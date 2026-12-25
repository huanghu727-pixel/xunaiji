import type Phaser from 'phaser';
import { ASSET_KEYS, SHARED_PLAYER_ASSET_KEY } from './assetCatalog';

type TextureDrawer = (graphics: Phaser.GameObjects.Graphics) => void;

function createPlaceholderTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: TextureDrawer,
): void {
  if (scene.textures.exists(key)) {
    return;
  }
  const graphics = scene.add.graphics();
  draw(graphics);
  graphics.generateTexture(key, width, height);
  graphics.destroy();
}

export function preparePlaceholderAssets(scene: Phaser.Scene): void {
  createPlaceholderTexture(scene, ASSET_KEYS.background, 1280, 720, (graphics) => {
    graphics.fillStyle(0x0d1720, 1);
    graphics.fillRect(0, 0, 1280, 720);
    graphics.fillStyle(0x1b3039, 1);
    graphics.fillRect(40, 100, 1200, 580);
    graphics.fillStyle(0x5eead4, 0.08);
    for (let x = 80; x < 1200; x += 80) {
      graphics.fillRect(x, 110, 2, 550);
    }
    graphics.fillStyle(0xf4c85e, 0.13);
    graphics.fillCircle(1080, 130, 180);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.bench, 650, 140, (graphics) => {
    graphics.fillStyle(0x243b48, 1);
    graphics.fillRoundedRect(0, 20, 650, 80, 20);
    graphics.fillStyle(0x4b7280, 1);
    graphics.fillRect(70, 100, 40, 40);
    graphics.fillRect(540, 100, 40, 40);
    graphics.lineStyle(4, 0x82c8d0, 0.7);
    graphics.strokeRoundedRect(2, 22, 646, 76, 20);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.leg, 140, 70, (graphics) => {
    graphics.fillStyle(0x78dcca, 1);
    graphics.fillRoundedRect(0, 8, 140, 54, 27);
    graphics.fillStyle(0xf6bd55, 1);
    graphics.fillEllipse(126, 35, 38, 24);
    graphics.lineStyle(3, 0x4fb9ad, 0.7);
    graphics.strokeRoundedRect(2, 10, 136, 50, 25);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.dumbbell, 280, 70, (graphics) => {
    graphics.fillStyle(0xe9eef2, 1);
    graphics.fillRect(73, 30, 134, 10);
    graphics.fillStyle(0x4b5660, 1);
    graphics.fillRoundedRect(18, 8, 58, 54, 12);
    graphics.fillRoundedRect(204, 8, 58, 54, 12);
    graphics.fillStyle(0x99a8b2, 1);
    graphics.fillRect(37, 0, 20, 70);
    graphics.fillRect(223, 0, 20, 70);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.clickBurst, 160, 160, (graphics) => {
    graphics.lineStyle(5, 0x5eead4, 0.9);
    graphics.strokeCircle(80, 80, 54);
    graphics.lineBetween(80, 8, 80, 24);
    graphics.lineBetween(80, 136, 80, 152);
    graphics.lineBetween(8, 80, 24, 80);
    graphics.lineBetween(136, 80, 152, 80);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.meterFrame, 360, 30, (graphics) => {
    graphics.fillStyle(0x07111c, 0.92);
    graphics.fillRoundedRect(0, 0, 360, 30, 15);
    graphics.lineStyle(2, 0xb8dce8, 0.35);
    graphics.strokeRoundedRect(1, 1, 358, 28, 15);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.meterFill, 340, 18, (graphics) => {
    graphics.fillStyle(0xffffff, 1);
    graphics.fillRoundedRect(0, 0, 340, 18, 9);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.dangerVignette, 1280, 720, (graphics) => {
    graphics.lineStyle(80, 0xc3374d, 0.32);
    graphics.strokeRect(0, 0, 1280, 720);
  });

  createPlaceholderTexture(scene, SHARED_PLAYER_ASSET_KEY, 80, 88, (graphics) => {
    graphics.fillStyle(0x0a1422, 0.35);
    graphics.fillEllipse(40, 80, 48, 10);
    graphics.fillStyle(0x78dcca, 1);
    graphics.fillEllipse(39, 48, 45, 57);
    graphics.fillCircle(43, 27, 21);
    graphics.fillStyle(0xbff8e9, 1);
    graphics.fillEllipse(42, 50, 25, 34);
    graphics.fillStyle(0xf6bd55, 1);
    graphics.fillTriangle(62, 27, 77, 33, 62, 39);
    graphics.fillStyle(0x07121e, 1);
    graphics.fillCircle(49, 23, 3.2);
    graphics.fillStyle(0xf4c95d, 1);
    graphics.fillRect(27, 74, 6, 11);
    graphics.fillRect(47, 74, 6, 11);
  });
}