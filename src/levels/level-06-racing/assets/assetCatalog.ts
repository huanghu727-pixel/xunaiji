import type Phaser from 'phaser';
import { preparePlaceholderAssets } from './placeholderAssets';

export const ASSET_KEYS = {
  background: 'level-06-racing:bg-main',
  road: 'level-06-racing:road',
  laneMark: 'level-06-racing:lane-mark',
  playerCar: 'level-06-racing:player-car',
  trafficCar: 'level-06-racing:traffic-car',
  finishLine: 'level-06-racing:finish-line',
  collisionFlash: 'level-06-racing:collision-flash',
} as const;

export const ASSET_SLOT_IDS = {
  background: 'bg-main',
  road: 'road',
  laneMark: 'lane-mark',
  playerCar: 'player-car',
  trafficCar: 'traffic-car',
  finishLine: 'finish-line',
  collisionFlash: 'collision-flash',
} as const;

export function prepareLevelAssets(scene: Phaser.Scene): void {
  preparePlaceholderAssets(scene);
}