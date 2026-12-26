import Phaser from 'phaser';
import { createPixelTexture, PIXEL_COLORS as C } from '../../../shared/assets/pixelArt';
import {
  ASSET_KEYS,
  EYE_STATE_FRAME_COUNT,
  EYE_STATE_FRAME_HEIGHT,
  EYE_STATE_FRAME_WIDTH,
  SHARED_HEAD_ASSET_KEY,
} from './assetCatalog';

export function preparePlaceholderAssets(scene: Phaser.Scene): void {
  createPixelTexture(scene, ASSET_KEYS.background, 160, 90, (g) => {
    g.fillStyle = C.sky; g.fillRect(0, 0, 160, 90); g.fillStyle = C.cream; g.fillRect(0, 54, 160, 36);
    g.fillStyle = C.paperShade; g.fillRect(8, 14, 35, 40); g.fillStyle = C.salmon; g.fillRect(125, 18, 25, 36); g.fillStyle = C.olive; g.fillRect(108, 54, 17, 22); g.fillRect(103, 48, 28, 10);
    g.fillStyle = C.ink; g.fillRect(8, 13, 35, 2); g.fillRect(125, 17, 25, 2); g.fillRect(0, 53, 160, 2); for (let y = 22; y < 50; y += 9) { g.fillRect(13, y, 5, 6); g.fillRect(130, y + 2, 5, 6); }
  });

  createPixelTexture(scene, ASSET_KEYS.bedBase, 175, 105, (g) => {
    g.fillStyle = C.ink; g.fillRect(0, 0, 175, 105); g.fillStyle = C.brown; g.fillRect(5, 5, 165, 95);
    g.fillStyle = C.paper; g.fillRect(0, 65, 175, 25); g.fillStyle = C.brownLight; g.fillRect(10, 50, 70, 25);
  });

  createPixelTexture(scene, ASSET_KEYS.blanket, 125, 65, (g) => {
    g.fillStyle = C.ink; g.fillRect(0, 20, 125, 45); g.fillStyle = C.salmon; g.fillRect(5, 14, 116, 43);
    g.fillStyle = C.salmonDark; for (let y = 24; y < 55; y += 10) g.fillRect(10, y, 106, 2);
  });

  createPixelTexture(scene, ASSET_KEYS.hudPanel, 95, 28, (g) => {
    g.fillStyle = C.ink; g.fillRect(0, 0, 95, 28); g.fillStyle = C.brownDark; g.fillRect(3, 3, 89, 22);
    g.fillStyle = C.amber; g.fillRect(5, 5, 8, 3);
  });

  createPixelTexture(scene, SHARED_HEAD_ASSET_KEY, 160, 120, (g) => {
    g.fillStyle = C.ink; g.fillRect(30, 5, 100, 5); g.fillRect(18, 10, 124, 9); g.fillRect(10, 19, 140, 75); g.fillRect(22, 94, 116, 18); g.fillRect(32, 108, 96, 8);
    g.fillStyle = C.brown; g.fillRect(35, 9, 90, 6); g.fillRect(22, 15, 116, 10); g.fillRect(15, 25, 130, 64); g.fillRect(27, 88, 106, 19); g.fillRect(37, 105, 86, 6);
    g.fillStyle = C.brownLight; g.fillRect(27, 26, 52, 20); g.fillRect(22, 48, 31, 31); g.fillStyle = C.brownDark; g.fillRect(126, 30, 15, 61); g.fillRect(113, 84, 31, 15);
    g.fillStyle = C.ink; g.fillRect(124, 42, 10, 4); g.fillRect(131, 46, 20, 7); g.fillStyle = C.beak; g.fillRect(132, 46, 19, 7); g.fillRect(124, 50, 17, 4); g.fillStyle = C.beakShade; g.fillRect(136, 52, 13, 2);
    g.fillStyle = C.ink; g.fillRect(120, 30, 8, 10); g.fillStyle = C.brownDark; g.fillRect(122, 32, 4, 5);
  });

  createPixelTexture(scene, ASSET_KEYS.darkCircle, 75, 45, (g) => {
    g.fillStyle = C.ink; g.fillRect(8, 6, 59, 33); g.fillRect(13, 3, 49, 39); g.fillStyle = C.brownDark; g.fillRect(10, 8, 55, 29); g.fillRect(15, 5, 45, 35); g.fillStyle = C.paper; g.fillRect(27, 14, 21, 16);
  });

  createEyeStatePlaceholder(scene);

  createPixelTexture(scene, ASSET_KEYS.clickBurst, 45, 45, (g) => {
    g.strokeStyle=C.ink; g.lineWidth=2; g.strokeRect(10, 10, 25, 25); g.strokeStyle=C.amber; g.lineWidth=1; g.strokeRect(12, 12, 21, 21); g.fillStyle = C.amber; g.fillRect(21, 0, 3, 8); g.fillRect(21, 37, 3, 8); g.fillRect(0, 21, 8, 3); g.fillRect(37, 21, 8, 3);
  });
}

function createEyeStatePlaceholder(scene: Phaser.Scene): void {
  if (scene.textures.exists(ASSET_KEYS.eyeStates)) {
    return;
  }
  const texture = scene.textures.createCanvas(
    ASSET_KEYS.eyeStates,
    EYE_STATE_FRAME_WIDTH * EYE_STATE_FRAME_COUNT,
    EYE_STATE_FRAME_HEIGHT,
  );
  if (!texture) {
    return;
  }
  const g = texture.getContext();
  g.imageSmoothingEnabled = false;
  for (let frame = 0; frame < EYE_STATE_FRAME_COUNT; frame += 1) {
    const x = frame * EYE_STATE_FRAME_WIDTH;
    const openness = 1 - frame / (EYE_STATE_FRAME_COUNT - 1);
    g.fillStyle = C.brown;
    g.fillRect(x, 0, EYE_STATE_FRAME_WIDTH, EYE_STATE_FRAME_HEIGHT);
    g.fillStyle = C.ink;
    g.fillRect(x + 4, 4, 118, 70);
    g.fillStyle = C.white;
    g.fillRect(x + 10, 12 + (1 - openness) * 26, 106, Math.max(4, 54 * openness));
    g.fillStyle = C.ink;
    g.fillRect(x + 40, 30, 46, Math.max(3, 28 * openness));
  }
  texture.refresh();
  for (let frame = 0; frame < EYE_STATE_FRAME_COUNT; frame += 1) {
    texture.add(
      frame,
      0,
      frame * EYE_STATE_FRAME_WIDTH,
      EYE_STATE_FRAME_WIDTH,
      EYE_STATE_FRAME_HEIGHT,
      0,
    );
  }
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
}
