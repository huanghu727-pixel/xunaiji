import type Phaser from 'phaser';
import { drawPixelBird, PIXEL_PALETTE } from '../../../shared/assets/pixelArt';
import { ASSET_KEYS, SHARED_PLAYER_ASSET_KEY } from './assetCatalog';
type Drawer=(g:Phaser.GameObjects.Graphics)=>void;
function create(s:Phaser.Scene,k:string,w:number,h:number,d:Drawer):void{if(s.textures.exists(k))return;const g=s.add.graphics();d(g);g.generateTexture(k,w,h);g.destroy();}
export function preparePlaceholderAssets(s:Phaser.Scene):void{
 create(s,ASSET_KEYS.background,1280,720,(g)=>{g.fillStyle(PIXEL_PALETTE.sky,1);g.fillRect(0,0,1280,720);g.fillStyle(PIXEL_PALETTE.cream,1);g.fillRect(35,70,1210,610);g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(27,62,1226,8);g.fillRect(27,62,8,626);g.fillStyle(PIXEL_PALETTE.paperShade,1);g.fillRect(80,100,260,180);g.fillStyle(PIXEL_PALETTE.salmon,1);g.fillRect(990,95,190,145);g.fillStyle(PIXEL_PALETTE.olive,1);g.fillRect(920,350,220,270);for(let x=90;x<1200;x+=100){g.fillStyle(PIXEL_PALETTE.paperShade,1);g.fillRect(x,110,3,540);}});
 create(s,ASSET_KEYS.bench,650,140,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,18,650,90);g.fillRect(70,108,48,32);g.fillRect(532,108,48,32);g.fillStyle(PIXEL_PALETTE.gray,1);g.fillRect(7,25,636,76);g.fillStyle(PIXEL_PALETTE.grayLight,1);g.fillRect(14,32,622,12);g.fillStyle(PIXEL_PALETTE.grayDark,1);g.fillRect(78,108,32,32);g.fillRect(540,108,32,32);});
 create(s,ASSET_KEYS.leg,140,70,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(4,4,132,62);g.fillStyle(PIXEL_PALETTE.brown,1);g.fillRect(10,10,120,50);g.fillStyle(PIXEL_PALETTE.brownLight,1);g.fillRect(16,15,100,14);g.fillStyle(PIXEL_PALETTE.beak,1);g.fillRect(110,22,24,24);});
 create(s,ASSET_KEYS.dumbbell,280,70,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(14,4,64,62);g.fillRect(202,4,64,62);g.fillRect(70,29,140,12);g.fillStyle(PIXEL_PALETTE.gray,1);g.fillRect(20,10,52,50);g.fillRect(208,10,52,50);g.fillStyle(PIXEL_PALETTE.grayLight,1);g.fillRect(74,32,132,6);});
 create(s,ASSET_KEYS.clickBurst,160,160,(g)=>{g.lineStyle(8,PIXEL_PALETTE.ink,1);g.strokeRect(40,40,80,80);g.lineStyle(6,PIXEL_PALETTE.teal,1);g.strokeRect(47,47,66,66);g.fillStyle(PIXEL_PALETTE.teal,1);g.fillRect(74,8,12,25);g.fillRect(74,127,12,25);g.fillRect(8,74,25,12);g.fillRect(127,74,25,12);});
 create(s,ASSET_KEYS.meterFrame,360,30,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,360,30);g.fillStyle(PIXEL_PALETTE.cream,1);g.fillRect(5,5,350,20);});
 create(s,ASSET_KEYS.meterFill,340,18,(g)=>{g.fillStyle(PIXEL_PALETTE.white,1);g.fillRect(0,0,340,18);});
 create(s,ASSET_KEYS.dangerVignette,1280,720,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,1280,30);g.fillRect(0,690,1280,30);g.fillRect(0,0,30,720);g.fillRect(1250,0,30,720);g.fillStyle(PIXEL_PALETTE.danger,1);g.fillRect(14,14,1252,16);g.fillRect(14,690,1252,16);g.fillRect(14,14,16,692);g.fillRect(1250,14,16,692);});
 if(!s.textures.exists(SHARED_PLAYER_ASSET_KEY))create(s,SHARED_PLAYER_ASSET_KEY,80,88,(g)=>drawPixelBird(g,80,88));
}