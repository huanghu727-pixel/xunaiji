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
  createPlaceholderTexture(scene, ASSET_KEYS.ceiling, 1280, 360, (graphics) => {
    graphics.fillStyle(0x120f1c, 1);
    graphics.fillRect(0, 0, 1280, 360);
    graphics.fillStyle(0x221b2f, 0.9);
    for (let y = 0; y < 360; y += 55) {
      graphics.fillRect(0, y, 1280, 3);
    }
  });

  createPlaceholderTexture(scene, ASSET_KEYS.floor, 1280, 360, (graphics) => {
    graphics.fillStyle(0x1b1721, 1);
    graphics.fillRect(0, 0, 1280, 360);
    graphics.lineStyle(2, 0x4b3a48, 0.45);
    for (let x = -200; x < 1480; x += 90) {
      graphics.lineBetween(640, 0, x, 360);
    }
    for (let y = 55; y < 360; y += 55) {
      graphics.lineBetween(0, y, 1280, y);
    }
  });

  createPlaceholderTexture(scene, ASSET_KEYS.wallSlice, 8, 720, (graphics) => {
    graphics.fillStyle(0x44394d, 1);
    graphics.fillRect(0, 0, 8, 720);
    graphics.fillStyle(0x6b5968, 0.45);
    for (let y = 0; y < 720; y += 48) {
      graphics.fillRect(0, y, 8, 3);
    }
    graphics.fillStyle(0x281f2d, 0.55);
    graphics.fillRect(0, 0, 1, 720);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.exitWall, 8, 720, (graphics) => {
    graphics.fillStyle(0x286557, 1);
    graphics.fillRect(0, 0, 8, 720);
    graphics.fillStyle(0xbff8e9, 0.75);
    for (let y = 0; y < 720; y += 60) {
      graphics.fillRect(0, y, 8, 12);
    }
  });

  createPlaceholderTexture(scene, ASSET_KEYS.ghost, 140, 180, (graphics) => {
    graphics.fillStyle(0xdff8ff, 0.82);
    graphics.fillCircle(70, 58, 42);
    graphics.fillRoundedRect(28, 58, 84, 90, 22);
    graphics.fillTriangle(28, 135, 48, 178, 66, 138);
    graphics.fillTriangle(66, 138, 86, 178, 112, 135);
    graphics.fillStyle(0x233047, 1);
    graphics.fillCircle(55, 55, 7);
    graphics.fillCircle(85, 55, 7);
    graphics.fillRoundedRect(52, 82, 36, 10, 5);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.dangerVignette, 1280, 720, (graphics) => {
    graphics.lineStyle(70, 0x8e2336, 0.38);
    graphics.strokeRect(0, 0, 1280, 720);
    graphics.lineStyle(24, 0xd73d53, 0.28);
    graphics.strokeRect(18, 18, 1244, 684);
  });
}