import type Phaser from 'phaser';
import { drawPixelBird, PIXEL_PALETTE } from '../../../shared/assets/pixelArt';
import { ASSET_KEYS, SHARED_PLAYER_ASSET_KEY } from './assetCatalog';

type TextureDrawer = (graphics: Phaser.GameObjects.Graphics) => void;

function createPlaceholderTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: TextureDrawer,
): void {
  if (scene.textures.exists(key)) return;
  const graphics = scene.add.graphics();
  draw(graphics);
  graphics.generateTexture(key, width, height);
  graphics.destroy();
}

export function preparePlaceholderAssets(scene: Phaser.Scene): void {
  createPlaceholderTexture(scene, ASSET_KEYS.background, 1280, 720, (g) => {
    g.fillStyle(PIXEL_PALETTE.sky, 1); g.fillRect(0, 0, 1280, 720);
    g.fillStyle(PIXEL_PALETTE.cream, 1); g.fillRect(70, 90, 250, 360); g.fillRect(350, 150, 220, 300); g.fillRect(820, 90, 300, 360);
    g.fillStyle(PIXEL_PALETTE.salmon, 1); g.fillRect(40, 180, 210, 270); g.fillRect(760, 150, 180, 300);
    g.fillStyle(PIXEL_PALETTE.ink, 1); g.fillRect(38, 178, 214, 6); g.fillRect(68, 88, 254, 6); g.fillRect(348, 148, 224, 6); g.fillRect(758, 148, 184, 6); g.fillRect(818, 88, 304, 6);
    for (let y = 220; y < 430; y += 70) for (let x = 80; x < 610; x += 85) { g.fillStyle(PIXEL_PALETTE.ink,1); g.fillRect(x,y,34,44); g.fillStyle(PIXEL_PALETTE.sky,1); g.fillRect(x+5,y+5,24,34); }
    for (let y = 210; y < 420; y += 62) for (let x = 840; x < 1090; x += 70) { g.fillStyle(PIXEL_PALETTE.ink,1); g.fillRect(x,y,30,38); g.fillStyle(PIXEL_PALETTE.cream,1); g.fillRect(x+5,y+5,20,28); }
    g.fillStyle(PIXEL_PALETTE.ink,1); g.fillRect(270,350,18,110); g.fillRect(330,330,18,130);
    g.fillStyle(PIXEL_PALETTE.olive,1); g.fillRect(235,285,90,85); g.fillRect(305,250,82,115); g.fillRect(255,235,55,60);
    g.fillStyle(PIXEL_PALETTE.green,1); g.fillRect(250,300,55,50); g.fillRect(318,270,50,75);
    g.fillStyle(PIXEL_PALETTE.grayLight,1); g.fillRect(0,450,1280,90);
    g.fillStyle(PIXEL_PALETTE.ink,1); g.fillRect(0,446,1280,6); g.fillRect(0,536,1280,5);
    g.fillStyle(PIXEL_PALETTE.paperShade,1); for(let x=0;x<1280;x+=110) g.fillRect(x,470,3,62);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.ground, 1280, 100, (g) => {
    g.fillStyle(PIXEL_PALETTE.ink,1); g.fillRect(0,0,1280,100);
    g.fillStyle(PIXEL_PALETTE.gray,1); g.fillRect(0,6,1280,94);
    g.fillStyle(PIXEL_PALETTE.grayLight,1); g.fillRect(0,6,1280,10);
    g.fillStyle(PIXEL_PALETTE.grayDark,1); for(let x=0;x<1280;x+=96) g.fillRect(x,20,4,80);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.lowObstacle, 80, 72, (g) => {
    g.fillStyle(PIXEL_PALETTE.ink,1); g.fillRect(0,0,80,72);
    g.fillStyle(PIXEL_PALETTE.salmon,1); g.fillRect(6,6,68,60);
    g.fillStyle(PIXEL_PALETTE.cream,1); g.fillRect(12,16,56,7); g.fillRect(12,38,56,7);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.highObstacle, 96, 396, (g) => {
    g.fillStyle(PIXEL_PALETTE.ink,1); g.fillRect(0,0,96,396);
    g.fillStyle(PIXEL_PALETTE.gray,1); g.fillRect(6,6,84,384);
    g.fillStyle(PIXEL_PALETTE.grayLight,1); g.fillRect(10,10,76,12);
    g.fillStyle(PIXEL_PALETTE.grayDark,1); for(let y=34;y<370;y+=48){ g.fillRect(10,y,76,4); g.fillRect(y%96<48?40:60,y,4,38); }
  });

  createPlaceholderTexture(scene, ASSET_KEYS.goalFlag, 90, 160, (g) => {
    g.fillStyle(PIXEL_PALETTE.ink,1); g.fillRect(14,10,10,145);
    g.fillStyle(PIXEL_PALETTE.white,1); g.fillRect(18,14,4,138);
    g.fillStyle(PIXEL_PALETTE.ink,1); g.fillRect(24,18,58,38); g.fillStyle(PIXEL_PALETTE.salmon,1); g.fillRect(29,23,48,28);
    g.fillStyle(PIXEL_PALETTE.ink,1); g.fillRect(4,150,38,8);
  });

  createPlaceholderTexture(scene, ASSET_KEYS.scarIcon, 24, 24, (g) => {
    g.fillStyle(PIXEL_PALETTE.ink,1); g.fillRect(3,3,18,18);
    g.lineStyle(4,PIXEL_PALETTE.danger,1); g.lineBetween(6,6,18,18); g.lineBetween(18,6,6,18);
  });

  if (!scene.textures.exists(SHARED_PLAYER_ASSET_KEY)) {
    createPlaceholderTexture(scene, SHARED_PLAYER_ASSET_KEY, 80, 88, (g) => drawPixelBird(g,80,88));
  }
}