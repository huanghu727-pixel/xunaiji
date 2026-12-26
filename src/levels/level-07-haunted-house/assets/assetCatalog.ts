import Phaser from 'phaser';
import ceilingUrl from './final/ceiling.png';
import dangerVignetteUrl from './final/danger-vignette.png';
import exitWallUrl from './final/exit-wall.png';
import floorUrl from './final/floor.png';
import ghostUrl from './final/ghost.png';
import wallSliceUrl from './final/wall-slice.png';
import { preparePlaceholderAssets } from './placeholderAssets';

export const ASSET_KEYS = {
  ceiling: 'level-07-haunted-house:ceiling',
  floor: 'level-07-haunted-house:floor',
  wallSlice: 'level-07-haunted-house:wall-slice',
  exitWall: 'level-07-haunted-house:exit-wall',
  ghost: 'level-07-haunted-house:ghost',
  dangerVignette: 'level-07-haunted-house:danger-vignette',
} as const;

export const ASSET_SLOT_IDS = {
  ceiling: 'ceiling',
  floor: 'floor',
  wallSlice: 'wall-slice',
  exitWall: 'exit-wall',
  ghost: 'ghost',
  dangerVignette: 'danger-vignette',
} as const;

const LEVEL_IMAGE_ASSETS = [
  [ASSET_KEYS.ceiling, ceilingUrl],
  [ASSET_KEYS.floor, floorUrl],
  [ASSET_KEYS.wallSlice, wallSliceUrl],
  [ASSET_KEYS.exitWall, exitWallUrl],
  [ASSET_KEYS.ghost, ghostUrl],
  [ASSET_KEYS.dangerVignette, dangerVignetteUrl],
] as const;

export function prepareLevelAssets(scene: Phaser.Scene): void {
  for (const [key, url] of LEVEL_IMAGE_ASSETS) {
    if (!scene.textures.exists(key)) {
      scene.load.image(key, url);
    }
  }
  scene.load.once(Phaser.Loader.Events.COMPLETE, () => {
    for (const [key] of LEVEL_IMAGE_ASSETS) {
      if (scene.textures.exists(key)) {
        scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
    }
    preparePlaceholderAssets(scene);
  });
}


const RAYCAST_FRAME_PREFIX = 'raycast-';

export function prepareRaycastWallFrames(
  scene: Phaser.Scene,
  key: string,
  frameCount: number,
): void {
  const texture = scene.textures.get(key);
  const source = texture.getSourceImage();
  const textureWidth = Math.max(1, source.width);
  const textureHeight = Math.max(1, source.height);
  const sampleWidth = Math.max(1, Math.ceil(textureWidth / frameCount));
  const availableWidth = Math.max(0, textureWidth - sampleWidth);

  for (let index = 0; index < frameCount; index += 1) {
    const name = getRaycastWallFrame(index);
    if (texture.has(name)) {
      continue;
    }
    const x = frameCount <= 1
      ? 0
      : Math.round((availableWidth * index) / (frameCount - 1));
    texture.add(name, 0, x, 0, sampleWidth, textureHeight);
  }
}

export function getRaycastWallFrame(index: number): string {
  return `${RAYCAST_FRAME_PREFIX}${index}`;
}
