import type Phaser from 'phaser';
import { ASSET_KEYS } from './assetCatalog';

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
    graphics.fillStyle(0x07101a, 1);
    graphics.fillRect(0, 0, 1280, 720);
    graphics.fillStyle(0x16252e, 1);
    graphics.fillRect(0, 0, 400, 720);
    graphics.fillRect(880, 0, 400, 720);
    graphics.fillStyle(0x243b47, 0.7);
    for (let y = 0; y < 720; y += 90) {
      graphics.fillRect(70, y, 260, 4);
      graphics.fillRect(930, y + 30, 260, 4);
    }
    graphics.fillStyle(0xf4c85e, 0.11);
    graphics.fillCircle(1000, 130, 170);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.road, 480, 720, (graphics) => {
    graphics.fillStyle(0x29323a, 1);
    graphics.fillRect(0, 0, 480, 720);
    graphics.fillStyle(0x606a71, 0.5);
    graphics.fillRect(0, 0, 10, 720);
    graphics.fillRect(470, 0, 10, 720);
    graphics.fillStyle(0x45515a, 0.65);
    for (let y = 0; y < 720; y += 120) {
      graphics.fillRect(30, y, 2, 90);
      graphics.fillRect(448, y + 30, 2, 90);
    }
  });

  createPlaceholderTexture(scene, ASSET_KEYS.laneMark, 8, 76, (graphics) => {
    graphics.fillStyle(0xf2e7b0, 0.82);
    graphics.fillRoundedRect(0, 0, 8, 76, 4);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.playerCar, 76, 132, (graphics) => {
    graphics.fillStyle(0x061015, 0.35);
    graphics.fillEllipse(38, 121, 62, 16);
    graphics.fillStyle(0x44d7c5, 1);
    graphics.fillRoundedRect(7, 8, 62, 116, 18);
    graphics.fillStyle(0x1a4a56, 1);
    graphics.fillRoundedRect(16, 26, 44, 38, 10);
    graphics.fillStyle(0xaef8ed, 1);
    graphics.fillRect(27, 72, 22, 34);
    graphics.fillStyle(0xffe59c, 1);
    graphics.fillRect(13, 10, 11, 8);
    graphics.fillRect(52, 10, 11, 8);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.trafficCar, 68, 118, (graphics) => {
    graphics.fillStyle(0x050a0f, 0.35);
    graphics.fillEllipse(34, 109, 54, 13);
    graphics.fillStyle(0xf06f68, 1);
    graphics.fillRoundedRect(5, 8, 58, 102, 16);
    graphics.fillStyle(0x522b35, 1);
    graphics.fillRoundedRect(14, 25, 40, 32, 8);
    graphics.fillStyle(0xffc2ad, 1);
    graphics.fillRect(16, 89, 36, 12);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.finishLine, 480, 58, (graphics) => {
    const size = 29;
    for (let x = 0; x < 480; x += size) {
      for (let row = 0; row < 2; row += 1) {
        for (let col = 0; col < 3; col += 1) {
          graphics.fillStyle((row + col) % 2 === 0 ? 0xf4f4e8 : 0x111922, 1);
          graphics.fillRect(x + col * 10, row * 29, 10, 29);
        }
      }
    }
  });

  createPlaceholderTexture(scene, ASSET_KEYS.collisionFlash, 180, 180, (graphics) => {
    graphics.fillStyle(0xffb36b, 0.22);
    graphics.fillCircle(90, 90, 78);
    graphics.lineStyle(6, 0xffb36b, 0.9);
    graphics.strokeCircle(90, 90, 64);
  });
}