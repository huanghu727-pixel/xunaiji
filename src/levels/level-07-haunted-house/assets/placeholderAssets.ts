import type Phaser from 'phaser';
import { PIXEL_PALETTE } from '../../../shared/assets/pixelArt';
import { ASSET_KEYS } from './assetCatalog';
type Drawer=(g:Phaser.GameObjects.Graphics)=>void;
function create(s:Phaser.Scene,k:string,w:number,h:number,d:Drawer):void{if(s.textures.exists(k))return;const g=s.add.graphics();d(g);g.generateTexture(k,w,h);g.destroy();}
export function preparePlaceholderAssets(s:Phaser.Scene):void{
 create(s,ASSET_KEYS.ceiling,1280,360,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,1280,360);g.fillStyle(PIXEL_PALETTE.brownDark,1);g.fillRect(0,0,1280,330);g.fillStyle(PIXEL_PALETTE.inkSoft,1);for(let y=0;y<330;y+=50)g.fillRect(0,y,1280,4);});
 create(s,ASSET_KEYS.floor,1280,360,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,1280,360);g.fillStyle(PIXEL_PALETTE.grayDark,1);g.fillRect(0,0,1280,350);g.fillStyle(PIXEL_PALETTE.gray,1);for(let y=40;y<360;y+=45)g.fillRect(0,y,1280,3);for(let x=-180;x<1500;x+=90){g.lineStyle(2,PIXEL_PALETTE.gray,0.32);g.lineBetween(640,0,x,360);}});
 create(s,ASSET_KEYS.wallSlice,8,720,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,8,720);g.fillStyle(PIXEL_PALETTE.brownDark,1);g.fillRect(0,0,6,720);g.fillStyle(PIXEL_PALETTE.grayDark,1);for(let y=0;y<720;y+=48)g.fillRect(0,y,6,4);});
 create(s,ASSET_KEYS.exitWall,8,720,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,8,720);g.fillStyle(PIXEL_PALETTE.teal,1);g.fillRect(0,0,6,720);g.fillStyle(PIXEL_PALETTE.cream,1);for(let y=0;y<720;y+=60)g.fillRect(0,y,6,12);});
 create(s,ASSET_KEYS.ghost,140,180,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(28,12,84,100);g.fillRect(18,30,104,70);g.fillRect(34,102,76,48);g.fillTriangle(34,148,38,178,64,148);g.fillTriangle(76,148,100,178,106,148);g.fillStyle(PIXEL_PALETTE.paper,1);g.fillRect(34,18,72,94);g.fillRect(24,36,92,58);g.fillRect(40,102,60,42);g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(51,48,12,14);g.fillRect(77,48,12,14);g.fillRect(57,82,28,7);});
 create(s,ASSET_KEYS.dangerVignette,1280,720,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,1280,34);g.fillRect(0,686,1280,34);g.fillRect(0,0,34,720);g.fillRect(1246,0,34,720);g.fillStyle(PIXEL_PALETTE.danger,1);g.fillRect(14,14,1252,20);g.fillRect(14,686,1252,20);g.fillRect(14,14,20,692);g.fillRect(1246,14,20,692);});
}