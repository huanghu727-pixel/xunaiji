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
    graphics.fillStyle(0x0d1422, 1);
    graphics.fillRect(0, 0, 1280, 720);
    graphics.fillStyle(0x19283d, 1);
    graphics.fillRect(30, 100, 720, 580);
    graphics.fillStyle(0x222f49, 1);
    graphics.fillRect(770, 100, 480, 580);
    graphics.fillStyle(0xeebf5c, 0.13);
    graphics.fillCircle(1110, 180, 190);
    graphics.fillStyle(0x5eead4, 0.1);
    graphics.fillCircle(120, 100, 150);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.productCard, 250, 150, (graphics) => {
    graphics.fillStyle(0x1d3652, 1);
    graphics.fillRoundedRect(0, 0, 250, 150, 18);
    graphics.lineStyle(2, 0x8dc9d8, 0.52);
    graphics.strokeRoundedRect(1, 1, 248, 148, 18);
    graphics.fillStyle(0x5eead4, 0.75);
    graphics.fillRoundedRect(18, 24, 72, 84, 12);
    graphics.fillStyle(0xf3c96f, 0.75);
    graphics.fillCircle(58, 52, 16);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.statusPanel, 390, 500, (graphics) => {
    graphics.fillStyle(0x101e31, 0.92);
    graphics.fillRoundedRect(0, 0, 390, 500, 28);
    graphics.lineStyle(2, 0xd9e8f4, 0.14);
    graphics.strokeRoundedRect(1, 1, 388, 498, 28);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.debtIcon, 42, 42, (graphics) => {
    graphics.fillStyle(0xfb8a78, 1);
    graphics.fillRoundedRect(5, 8, 32, 26, 6);
    graphics.fillStyle(0x2a1119, 1);
    graphics.fillRect(10, 14, 22, 3);
    graphics.fillRect(10, 22, 14, 3);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.lifeIcon, 42, 42, (graphics) => {
    graphics.fillStyle(0x6ee7d5, 1);
    graphics.fillCircle(15, 16, 11);
    graphics.fillCircle(27, 16, 11);
    graphics.fillTriangle(5, 18, 37, 18, 21, 38);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.meterFrame, 320, 26, (graphics) => {
    graphics.fillStyle(0x07111c, 0.9);
    graphics.fillRoundedRect(0, 0, 320, 26, 13);
    graphics.lineStyle(2, 0xb8dce8, 0.3);
    graphics.strokeRoundedRect(1, 1, 318, 24, 13);
  });


  createPlaceholderTexture(scene, ASSET_KEYS.meterFill, 300, 16, (graphics) => {
    graphics.fillStyle(0xffffff, 1);
    graphics.fillRoundedRect(0, 0, 300, 16, 8);
  });
  createPlaceholderTexture(scene, ASSET_KEYS.purchaseBurst, 150, 150, (graphics) => {
    graphics.lineStyle(5, 0xf8d471, 0.9);
    graphics.strokeCircle(75, 75, 52);
    graphics.lineBetween(75, 8, 75, 24);
    graphics.lineBetween(75, 126, 75, 142);
    graphics.lineBetween(8, 75, 24, 75);
    graphics.lineBetween(126, 75, 142, 75);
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