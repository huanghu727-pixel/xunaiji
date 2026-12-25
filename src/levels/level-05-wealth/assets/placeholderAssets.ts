import type Phaser from 'phaser';
import { drawPixelBird, PIXEL_PALETTE } from '../../../shared/assets/pixelArt';
import { ASSET_KEYS, SHARED_PLAYER_ASSET_KEY } from './assetCatalog';
type Drawer=(g:Phaser.GameObjects.Graphics)=>void;
function create(s:Phaser.Scene,k:string,w:number,h:number,d:Drawer):void{if(s.textures.exists(k))return;const g=s.add.graphics();d(g);g.generateTexture(k,w,h);g.destroy();}
export function preparePlaceholderAssets(s:Phaser.Scene):void{
 create(s,ASSET_KEYS.background,1280,720,(g)=>{g.fillStyle(PIXEL_PALETTE.sky,1);g.fillRect(0,0,1280,720);g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(22,70,740,610);g.fillRect(772,70,486,610);g.fillStyle(PIXEL_PALETTE.cream,1);g.fillRect(30,78,724,594);g.fillStyle(PIXEL_PALETTE.paperShade,1);g.fillRect(780,78,470,594);g.fillStyle(PIXEL_PALETTE.salmon,1);g.fillRect(40,88,210,120);g.fillStyle(PIXEL_PALETTE.olive,1);g.fillRect(1040,88,190,160);});
 create(s,ASSET_KEYS.productCard,250,150,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,250,150);g.fillStyle(PIXEL_PALETTE.paper,1);g.fillRect(6,6,238,138);g.fillStyle(PIXEL_PALETTE.salmon,1);g.fillRect(18,24,72,84);g.fillStyle(PIXEL_PALETTE.cream,1);g.fillRect(30,40,48,50);g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(30,92,48,5);});
 create(s,ASSET_KEYS.statusPanel,390,500,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,390,500);g.fillStyle(PIXEL_PALETTE.paper,1);g.fillRect(7,7,376,486);g.fillStyle(PIXEL_PALETTE.paperShade,1);g.fillRect(18,115,354,340);});
 create(s,ASSET_KEYS.debtIcon,42,42,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(3,7,36,30);g.fillStyle(PIXEL_PALETTE.salmon,1);g.fillRect(7,11,28,22);g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(11,16,20,4);g.fillRect(11,24,13,4);});
 create(s,ASSET_KEYS.lifeIcon,42,42,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(7,6,26,8);g.fillRect(3,13,34,14);g.fillRect(8,27,24,8);g.fillRect(14,35,12,5);g.fillStyle(PIXEL_PALETTE.teal,1);g.fillRect(9,10,22,16);g.fillRect(14,26,12,7);});
 create(s,ASSET_KEYS.meterFrame,320,26,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,320,26);g.fillStyle(PIXEL_PALETTE.cream,1);g.fillRect(5,5,310,16);});
 create(s,ASSET_KEYS.meterFill,300,16,(g)=>{g.fillStyle(PIXEL_PALETTE.white,1);g.fillRect(0,0,300,16);});
 create(s,ASSET_KEYS.purchaseBurst,150,150,(g)=>{g.lineStyle(7,PIXEL_PALETTE.ink,1);g.strokeRect(37,37,76,76);g.lineStyle(6,PIXEL_PALETTE.amber,1);g.strokeRect(44,44,62,62);g.fillStyle(PIXEL_PALETTE.amber,1);g.fillRect(70,5,10,26);g.fillRect(70,119,10,26);g.fillRect(5,70,26,10);g.fillRect(119,70,26,10);});
 if(!s.textures.exists(SHARED_PLAYER_ASSET_KEY))create(s,SHARED_PLAYER_ASSET_KEY,80,88,(g)=>drawPixelBird(g,80,88));
}