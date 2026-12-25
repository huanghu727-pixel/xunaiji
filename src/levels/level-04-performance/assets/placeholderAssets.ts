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
    graphics.fillStyle(0x0b1421, 1);
    graphics.fillRect(0, 0, 1280, 720);
    graphics.fillStyle(0x152b3a, 1);
    graphics.fillRect(100, 90, 1080, 590);
    graphics.fillStyle(0x1d3c4c, 0.8);
    graphics.fillRect(120, 110, 1040, 550);
    graphics.fillStyle(0x5eead4, 0.08);
    for (let x = 150; x < 1140; x += 90) {
      graphics.fillRect(x, 120, 2, 530);
    }
    graphics.fillStyle(0xf8c96b, 0.25);
    graphics.fillCircle(145, 120, 130);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.sheet, 380, 14, (graphics) => {
    graphics.fillStyle(0xdde7e8, 1);
    graphics.fillRoundedRect(0, 0, 380, 14, 4);
    graphics.lineStyle(1, 0x738997, 0.7);
    graphics.lineBetween(16, 7, 364, 7);
    graphics.fillStyle(0x6dc8bd, 0.8);
    graphics.fillRect(18, 3, 34, 3);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.safeBand, 440, 192, (graphics) => {
    graphics.fillStyle(0x5eead4, 0.1);
    graphics.fillRect(0, 0, 440, 192);
    graphics.lineStyle(2, 0x5eead4, 0.52);
    graphics.strokeRect(1, 1, 438, 190);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.dangerLine, 440, 10, (graphics) => {
    graphics.fillStyle(0xfb8a78, 0.88);
    graphics.fillRect(0, 2, 440, 6);
    for (let x = 0; x < 440; x += 28) {
      graphics.fillTriangle(x, 8, x + 14, 8, x + 7, 1);
    }
  });

  createPlaceholderTexture(scene, ASSET_KEYS.addButton, 260, 120, (graphics) => {
    graphics.fillStyle(0x185849, 1);
    graphics.fillRoundedRect(0, 0, 260, 120, 22);
    graphics.lineStyle(3, 0x7ff4dc, 0.9);
    graphics.strokeRoundedRect(1, 1, 258, 118, 22);
    graphics.fillStyle(0xc7fff4, 1);
    graphics.fillRect(108, 24, 44, 72);
    graphics.fillRect(94, 38, 72, 44);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.removeButton, 260, 120, (graphics) => {
    graphics.fillStyle(0x65313a, 1);
    graphics.fillRoundedRect(0, 0, 260, 120, 22);
    graphics.lineStyle(3, 0xffa08d, 0.9);
    graphics.strokeRoundedRect(1, 1, 258, 118, 22);
    graphics.fillStyle(0xffe1dc, 1);
    graphics.fillRect(94, 38, 72, 44);
  });
}