import type Phaser from 'phaser';
import { drawPixelBird, PIXEL_PALETTE } from '../../../shared/assets/pixelArt';
import { ASSET_KEYS, SHARED_PLAYER_ASSET_KEY } from './assetCatalog';

type TextureDrawer = (graphics: Phaser.GameObjects.Graphics) => void;
function create(scene: Phaser.Scene,key:string,w:number,h:number,draw:TextureDrawer):void{if(scene.textures.exists(key))return;const g=scene.add.graphics();draw(g);g.generateTexture(key,w,h);g.destroy();}

export function preparePlaceholderAssets(scene: Phaser.Scene): void {
  create(scene,ASSET_KEYS.background,1280,720,(g)=>{
    g.fillStyle(PIXEL_PALETTE.sky,1);g.fillRect(0,0,1280,720);
    g.fillStyle(PIXEL_PALETTE.cream,1);g.fillRect(0,420,1280,300);
    g.fillStyle(PIXEL_PALETTE.grayLight,1);g.fillRect(0,560,1280,80);
    g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(90,120,220,22);g.fillRect(90,120,22,400);g.fillRect(310,120,10,400);
    g.fillStyle(PIXEL_PALETTE.salmon,1);g.fillRect(112,142,198,378);
    g.fillStyle(PIXEL_PALETTE.paperShade,1);g.fillRect(990,80,220,240);g.fillRect(1020,320,190,190);
    g.fillStyle(PIXEL_PALETTE.ink,1);for(let y=160;y<480;y+=65)g.fillRect(140,y,130,8);
    g.fillStyle(PIXEL_PALETTE.olive,1);g.fillRect(850,420,75,140);g.fillRect(810,370,150,90);g.fillRect(880,330,60,90);
    g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,555,1280,5);
  });
  create(scene,ASSET_KEYS.storyBook,820,380,(g)=>{
    g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,820,380);
    g.fillStyle(PIXEL_PALETTE.brown,1);g.fillRect(8,8,804,364);
    g.fillStyle(PIXEL_PALETTE.paper,1);g.fillRect(24,24,770,332);
    g.fillStyle(PIXEL_PALETTE.paperShade,1);g.fillRect(403,28,8,324);
    g.fillStyle(PIXEL_PALETTE.ink,1);for(let y=90;y<=300;y+=42){g.fillRect(60,y,330,3);g.fillRect(454,y,310,3);}
    g.fillStyle(PIXEL_PALETTE.salmon,1);g.fillRect(28,28,78,12);g.fillRect(28,28,12,78);
  });
  create(scene,ASSET_KEYS.questionCard,900,100,(g)=>{
    g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,900,100);
    g.fillStyle(PIXEL_PALETTE.paper,1);g.fillRect(6,6,888,88);
    g.fillStyle(PIXEL_PALETTE.teal,1);g.fillRect(18,42,12,16);
  });
  create(scene,ASSET_KEYS.optionCard,380,130,(g)=>{
    g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,380,130);
    g.fillStyle(PIXEL_PALETTE.paper,1);g.fillRect(6,6,368,118);
    g.fillStyle(PIXEL_PALETTE.teal,1);g.fillRect(18,20,10,90);
    g.fillStyle(PIXEL_PALETTE.paperShade,1);g.fillRect(36,20,320,90);
  });
  create(scene,ASSET_KEYS.scarIcon,24,24,(g)=>{
    g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(3,3,18,18);
    g.lineStyle(4,PIXEL_PALETTE.danger,1);g.lineBetween(6,6,18,18);g.lineBetween(18,6,6,18);
  });
  if(!scene.textures.exists(SHARED_PLAYER_ASSET_KEY))create(scene,SHARED_PLAYER_ASSET_KEY,80,88,(g)=>drawPixelBird(g,80,88));
}