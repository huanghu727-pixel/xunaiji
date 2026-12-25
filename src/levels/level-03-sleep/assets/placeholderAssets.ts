import type Phaser from 'phaser';
import { ASSET_KEYS, SHARED_HEAD_ASSET_KEY } from './assetCatalog';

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
    graphics.fillStyle(0x14152b, 1);
    graphics.fillRect(0, 0, 1280, 720);
    graphics.fillStyle(0x29264a, 1);
    graphics.fillCircle(160, 110, 190);
    graphics.fillStyle(0x4d3047, 0.42);
    graphics.fillCircle(1100, 570, 260);
    graphics.fillStyle(0xd7e9ff, 0.6);
    for (let index = 0; index < 26; index += 1) {
      graphics.fillCircle(30 + ((index * 151) % 1210), 30 + ((index * 79) % 300), 1.5);
    }
  });

  createPlaceholderTexture(scene, SHARED_HEAD_ASSET_KEY, 640, 480, (graphics) => {
    graphics.fillStyle(0x10202b, 0.28);
    graphics.fillEllipse(320, 432, 390, 48);
    graphics.fillStyle(0x78dcca, 1);
    graphics.fillEllipse(320, 235, 510, 410);
    graphics.fillStyle(0xbff8e9, 1);
    graphics.fillEllipse(320, 290, 350, 280);
    graphics.fillStyle(0xf6bd55, 1);
    graphics.fillTriangle(560, 245, 625, 285, 560, 320);
    graphics.fillStyle(0x0a1420, 0.72);
    graphics.fillEllipse(320, 182, 190, 46);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.eyeOpen, 240, 150, (graphics) => {
    graphics.fillStyle(0xfffdf4, 1);
    graphics.fillEllipse(120, 75, 228, 136);
    graphics.fillStyle(0x8a6040, 1);
    graphics.fillCircle(120, 78, 45);
    graphics.fillStyle(0x080c12, 1);
    graphics.fillCircle(120, 78, 24);
    graphics.fillStyle(0xffffff, 0.9);
    graphics.fillCircle(132, 66, 8);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.upperLid, 260, 175, (graphics) => {
    graphics.fillStyle(0x78dcca, 1);
    graphics.fillRoundedRect(0, 0, 260, 175, 22);
    graphics.fillStyle(0x66c6b8, 1);
    graphics.fillEllipse(130, 160, 250, 70);
    graphics.lineStyle(3, 0x3d9f96, 0.8);
    graphics.lineBetween(18, 166, 242, 166);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.lowerLid, 260, 86, (graphics) => {
    graphics.fillStyle(0x78dcca, 1);
    graphics.fillRoundedRect(0, 0, 260, 86, 20);
    graphics.fillEllipse(130, 4, 248, 45);
    graphics.lineStyle(3, 0x3d9f96, 0.75);
    graphics.lineBetween(18, 7, 242, 7);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.darkCircle, 300, 180, (graphics) => {
    graphics.fillStyle(0x3d1f3f, 1);
    graphics.fillEllipse(150, 90, 286, 164);
    graphics.fillStyle(0x2e1836, 1);
    graphics.fillEllipse(150, 90, 226, 122);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.clickBurst, 180, 180, (graphics) => {
    graphics.lineStyle(6, 0xffe29a, 0.95);
    graphics.strokeCircle(90, 90, 64);
    for (let index = 0; index < 8; index += 1) {
      const angle = (Math.PI * 2 * index) / 8;
      graphics.lineBetween(
        90 + Math.cos(angle) * 72,
        90 + Math.sin(angle) * 72,
        90 + Math.cos(angle) * 86,
        90 + Math.sin(angle) * 86,
      );
    }
  });
}