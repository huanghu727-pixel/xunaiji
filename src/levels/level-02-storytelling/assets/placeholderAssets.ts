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
    graphics.fillStyle(0x101a2c, 1);
    graphics.fillRect(0, 0, 1280, 720);
    graphics.fillStyle(0x253552, 1);
    graphics.fillRect(0, 470, 1280, 250);
    graphics.fillStyle(0x294f5a, 0.7);
    graphics.fillCircle(180, 120, 150);
    graphics.fillStyle(0x6c4a43, 0.25);
    graphics.fillCircle(1080, 250, 220);
    graphics.fillStyle(0xf8d88b, 0.5);
    graphics.fillCircle(1030, 100, 48);
    graphics.fillStyle(0xdcecff, 0.55);
    for (let index = 0; index < 22; index += 1) {
      const x = 35 + ((index * 157) % 1210);
      const y = 35 + ((index * 83) % 300);
      graphics.fillCircle(x, y, index % 4 === 0 ? 2 : 1.2);
    }
  });

  createPlaceholderTexture(scene, ASSET_KEYS.storyBook, 820, 380, (graphics) => {
    graphics.fillStyle(0x6f493b, 1);
    graphics.fillRoundedRect(0, 0, 820, 380, 20);
    graphics.fillStyle(0xf5e7c8, 1);
    graphics.fillRoundedRect(20, 20, 780, 340, 12);
    graphics.fillStyle(0xd8bd91, 1);
    graphics.fillRect(403, 28, 8, 324);
    graphics.lineStyle(2, 0xbba67f, 0.65);
    for (let y = 100; y <= 300; y += 45) {
      graphics.lineBetween(60, y, 365, y);
      graphics.lineBetween(455, y, 760, y);
    }
    graphics.fillStyle(0xc67057, 0.8);
    graphics.fillTriangle(30, 30, 115, 30, 30, 115);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.questionCard, 900, 100, (graphics) => {
    graphics.fillStyle(0x10253a, 0.96);
    graphics.fillRoundedRect(0, 0, 900, 100, 18);
    graphics.lineStyle(2, 0x5eead4, 0.62);
    graphics.strokeRoundedRect(1, 1, 898, 98, 18);
    graphics.fillStyle(0x5eead4, 0.9);
    graphics.fillCircle(34, 50, 7);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.optionCard, 380, 130, (graphics) => {
    graphics.fillStyle(0x18324b, 1);
    graphics.fillRoundedRect(0, 0, 380, 130, 18);
    graphics.lineStyle(2, 0x9ec8d8, 0.48);
    graphics.strokeRoundedRect(1, 1, 378, 128, 18);
    graphics.fillStyle(0x5eead4, 0.72);
    graphics.fillRoundedRect(18, 18, 8, 94, 4);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.scarIcon, 24, 24, (graphics) => {
    graphics.lineStyle(3, 0xff8a78, 1);
    graphics.lineBetween(5, 5, 19, 19);
    graphics.lineBetween(19, 5, 5, 19);
    graphics.fillStyle(0xffd0c8, 0.9);
    graphics.fillCircle(12, 12, 2);
  });

  createPlaceholderTexture(scene, SHARED_PLAYER_ASSET_KEY, 80, 88, (graphics) => {
    // 仅表达共享无翼鸟的占位轮廓，不作为正式外观定稿。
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