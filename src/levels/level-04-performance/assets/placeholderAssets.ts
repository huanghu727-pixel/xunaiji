import type Phaser from 'phaser';
import { PIXEL_PALETTE } from '../../../shared/assets/pixelArt';
import { ASSET_KEYS } from './assetCatalog';
type Drawer=(g:Phaser.GameObjects.Graphics)=>void;
function create(s:Phaser.Scene,k:string,w:number,h:number,d:Drawer):void{if(s.textures.exists(k))return;const g=s.add.graphics();d(g);g.generateTexture(k,w,h);g.destroy();}
export function preparePlaceholderAssets(s:Phaser.Scene):void{
 create(s,ASSET_KEYS.background,1280,720,(g)=>{g.fillStyle(PIXEL_PALETTE.sky,1);g.fillRect(0,0,1280,720);g.fillStyle(PIXEL_PALETTE.cream,1);g.fillRect(50,60,1180,620);g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(42,52,1196,8);g.fillRect(42,52,8,636);g.fillStyle(PIXEL_PALETTE.paperShade,1);g.fillRect(90,100,250,180);g.fillStyle(PIXEL_PALETTE.salmon,1);g.fillRect(980,90,180,170);g.fillStyle(PIXEL_PALETTE.olive,1);g.fillRect(920,590,260,70);for(let x=100;x<1180;x+=120){g.fillStyle(PIXEL_PALETTE.paperShade,1);g.fillRect(x,110,3,500);}});
 create(s,ASSET_KEYS.sheet,380,14,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,380,14);g.fillStyle(PIXEL_PALETTE.paper,1);g.fillRect(4,3,372,8);g.fillStyle(PIXEL_PALETTE.salmon,1);g.fillRect(18,5,34,4);});
 create(s,ASSET_KEYS.safeBand,440,192,(g)=>{g.fillStyle(PIXEL_PALETTE.olive,0.36);g.fillRect(0,0,440,192);g.lineStyle(5,PIXEL_PALETTE.ink,0.75);g.strokeRect(2,2,436,188);});
 create(s,ASSET_KEYS.dangerLine,440,10,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,440,10);g.fillStyle(PIXEL_PALETTE.salmon,1);for(let x=0;x<440;x+=28)g.fillRect(x+4,3,20,4);});
 create(s,ASSET_KEYS.addButton,260,120,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,260,120);g.fillStyle(PIXEL_PALETTE.teal,1);g.fillRect(6,6,248,108);g.fillStyle(PIXEL_PALETTE.paper,1);g.fillRect(108,24,44,72);g.fillRect(94,38,72,44);});
 create(s,ASSET_KEYS.removeButton,260,120,(g)=>{g.fillStyle(PIXEL_PALETTE.ink,1);g.fillRect(0,0,260,120);g.fillStyle(PIXEL_PALETTE.salmon,1);g.fillRect(6,6,248,108);g.fillStyle(PIXEL_PALETTE.paper,1);g.fillRect(94,38,72,44);});
}