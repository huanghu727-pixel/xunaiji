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
    graphics.fillStyle(0x0b1b31, 1);
    graphics.fillRect(0, 0, 1280, 720);
    graphics.fillStyle(0x153b51, 1);
    graphics.fillRect(0, 250, 1280, 470);
    graphics.fillStyle(0x1b5361, 0.9);
    graphics.fillTriangle(0, 510, 320, 250, 610, 510);
    graphics.fillTriangle(270, 510, 640, 210, 1010, 510);
    graphics.fillTriangle(760, 510, 1040, 300, 1280, 510);
    graphics.fillStyle(0xf7d58a, 0.9);
    graphics.fillCircle(1060, 150, 54);
    graphics.fillStyle(0xdff8ff, 0.7);
    for (let index = 0; index < 24; index += 1) {
      const x = 34 + ((index * 137) % 1180);
      const y = 36 + ((index * 73) % 260);
      graphics.fillCircle(x, y, index % 3 === 0 ? 2.5 : 1.5);
    }
    graphics.fillStyle(0x0a1627, 0.34);
    graphics.fillRect(0, 490, 1280, 130);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.ground, 1280, 100, (graphics) => {
    graphics.fillStyle(0x152d36, 1);
    graphics.fillRect(0, 0, 1280, 100);
    graphics.fillStyle(0x5eead4, 0.9);
    graphics.fillRect(0, 0, 1280, 5);
    graphics.fillStyle(0x244a4f, 1);
    for (let x = -20; x < 1280; x += 64) {
      graphics.fillTriangle(x, 10, x + 34, 10, x + 10, 34);
    }
  });

  createPlaceholderTexture(scene, ASSET_KEYS.lowObstacle, 80, 72, (graphics) => {
    graphics.fillStyle(0xdc8b3f, 1);
    graphics.fillRoundedRect(1, 1, 78, 70, 8);
    graphics.lineStyle(3, 0xffd28a, 1);
    graphics.strokeRoundedRect(1, 1, 78, 70, 8);
    graphics.fillStyle(0x7c4327, 0.85);
    graphics.fillRect(14, 18, 52, 7);
    graphics.fillRect(14, 42, 52, 7);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.highObstacle, 96, 396, (graphics) => {
    graphics.fillStyle(0x8f3944, 1);
    graphics.fillRoundedRect(1, 1, 94, 394, 10);
    graphics.lineStyle(4, 0xffa08d, 1);
    graphics.strokeRoundedRect(1, 1, 94, 394, 10);
    graphics.fillStyle(0xf8cf75, 0.92);
    for (let y = 28; y < 356; y += 58) {
      graphics.fillRect(10, y, 76, 10);
    }
    graphics.fillStyle(0x2a101d, 0.78);
    graphics.fillTriangle(8, 26, 88, 26, 48, 70);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.goalFlag, 90, 160, (graphics) => {
    graphics.fillStyle(0xd8e7ef, 1);
    graphics.fillRect(18, 16, 5, 142);
    graphics.fillStyle(0xf9c85d, 1);
    graphics.fillTriangle(23, 18, 78, 44, 23, 70);
    graphics.fillStyle(0x69e2cd, 1);
    graphics.fillEllipse(20, 158, 30, 8);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.scarIcon, 24, 24, (graphics) => {
    graphics.lineStyle(3, 0xff8a78, 1);
    graphics.lineBetween(5, 5, 19, 19);
    graphics.lineBetween(19, 5, 5, 19);
    graphics.fillStyle(0xffd0c8, 0.9);
    graphics.fillCircle(12, 12, 2);
  });

  createPlaceholderTexture(scene, SHARED_PLAYER_ASSET_KEY, 80, 88, (graphics) => {
    // 仅表达“无翼鸟”的占位轮廓，不作为后续共享角色的正式视觉定稿。
    graphics.fillStyle(0x1e2a3b, 0.35);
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