import Phaser from 'phaser';
import { GAME_SETTINGS } from '../config/game';
import { WorldScene } from '../world/WorldScene';
import { WORLD_SCENE_KEY } from '../world/config';
import { levelSceneKey, type LevelDefinition } from './contracts';

export function createGame(levels: readonly LevelDefinition[]): Phaser.Game {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: GAME_SETTINGS.width,
    height: GAME_SETTINGS.height,
    backgroundColor: GAME_SETTINGS.backgroundColor,
    banner: false,
    pixelArt: true,
    // 第一版只按桌面键鼠设计；触屏按钮接入前不要把这里误当成已支持手机操作。
    input: {
      keyboard: true,
      mouse: true,
      touch: true,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 1500 },
        debug: false,
      },
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_SETTINGS.width,
      height: GAME_SETTINGS.height,
    },
    render: {
      antialias: false,
      roundPixels: true,
    },
  });

  game.scene.add(WORLD_SCENE_KEY, WorldScene, false);

  for (const level of levels) {
    game.scene.add(levelSceneKey(level.metadata.id), level.sceneClass, false);
  }

  return game;
}
