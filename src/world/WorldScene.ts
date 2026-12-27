import Phaser from 'phaser';
import { LevelGuide } from '../game/LevelGuide';
import { prepareWorldAssets, WORLD_ASSET_KEYS } from './assets/assetCatalog';
import { getLevelEgg } from './eggs';
import { WORLD_PHASES, WORLD_SCENE_KEY, type PhaseDefinition, type PhaseId } from './config';
import type { BuildingStatus, GateStatus } from './worldState';

const PLAYER_TEXTURE_KEY = WORLD_ASSET_KEYS.player;
const PLAYER_SPEED = 230;

interface MapInteractable { readonly id: string; readonly x: number; readonly y: number; readonly label: string; readonly message: string; }
interface GateView { readonly levelId: string; readonly title: string; readonly x: number; readonly status: GateStatus; }

export interface WorldSceneData {
  readonly mode: 'map' | 'corridor';
  readonly buildings?: Readonly<Record<PhaseId, BuildingStatus>>;
  readonly phase?: PhaseDefinition;
  readonly gates?: readonly GateView[];
  readonly spawnX?: number;
  readonly notice?: string;
  readonly onBuildingEnter?: (phaseId: PhaseId) => void;
  readonly onGateEnter?: (levelId: string) => void;
  readonly onMapReturn?: () => void;
}

interface CorridorInteractable {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly label: string;
  readonly message: string;
  readonly kind: 'block' | 'book' | 'clock' | 'files' | 'bag' | 'flag' | 'lantern' | 'dumbbell';
}

const CORRIDOR_INTERACTABLES: Readonly<Record<PhaseId, readonly CorridorInteractable[]>> = {
  'phase-1': [
    { id: 'jump-block', x: 445, y: 550, label: '练习墩', message: '墩子上刻着一行小字：再跳两次，就会更高一点。', kind: 'block' },
    { id: 'story-book', x: 775, y: 550, label: '故事书', message: '摊开的书页上写着：别选最响亮的答案。', kind: 'book' },
    { id: 'sleep-clock', x: 1_105, y: 550, label: '旧闹钟', message: '闹钟停在 15:00，秒针却还在轻轻发抖。', kind: 'clock' },
  ],
  'phase-2': [
    { id: 'work-files', x: 610, y: 550, label: '文件堆', message: '一摞永远做不完的工作文件，最上面那张写着“再坚持十秒”。', kind: 'files' },
    { id: 'shopping-bag', x: 1_000, y: 550, label: '购物袋', message: '价签背面写着：负债不要达到 20。', kind: 'bag' },
  ],
  'phase-3': [
    { id: 'race-flag', x: 445, y: 550, label: '方格旗', message: '旗角沾着赛道上的灰，像是在催你继续加速。', kind: 'flag' },
    { id: 'ghost-lantern', x: 775, y: 550, label: '幽灵灯', message: '靠近时灯光忽明忽暗，却没有真的熄灭。', kind: 'lantern' },
    { id: 'fitness-dumbbell', x: 1_105, y: 550, label: '小杠铃', message: '它比看起来更沉，旁边写着：体力耗尽前别松手。', kind: 'dumbbell' },
  ],
};

const MAP_INTERACTABLES: readonly MapInteractable[] = [
  { id: 'sign', x: 520, y: 565, label: '路牌', message: '方向键或 WASD 移动，靠近建筑和关卡门会自动进入。' },
  { id: 'mailbox', x: 760, y: 565, label: '邮箱', message: '一封没有寄出的信，收件人写着“未来的我们”。' },
  { id: 'bench', x: 910, y: 505, label: '长椅', message: 'Kiwi 坐下来喘了口气，又继续向前。' },
  { id: 'fountain', x: 370, y: 565, label: '许愿池', message: '水面闪了一下，像是在回应某个没有说出口的愿望。' },
];

export class WorldScene extends Phaser.Scene {
  private sceneData!: WorldSceneData;
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyE!: Phaser.Input.Keyboard.Key;
  private keyEnter!: Phaser.Input.Keyboard.Key;
  private promptBubble!: Phaser.GameObjects.Container;
  private promptBubbleText!: Phaser.GameObjects.Text;
  private promptBubbleLabel = '';
  private guide!: LevelGuide;
  private guideText = '';
  private noticeUntil = 0;
  private interactionLocked = false;
  private returningToMap = false;
  private gatePositions: Array<{ levelId: string; x: number; status: GateStatus }> = [];
  private buildingPositions: Array<{ phaseId: PhaseId; x: number; y: number; status: BuildingStatus }> = [];
  private corridorInteractables: CorridorInteractable[] = [];

  public constructor() { super({ key: WORLD_SCENE_KEY }); }

  public init(data: WorldSceneData): void {
    this.sceneData = data;
    this.guideText = '';
    this.noticeUntil = data.notice ? this.time.now + 2_600 : 0;
    this.interactionLocked = false;
    this.returningToMap = false;
    this.gatePositions = [];
    this.buildingPositions = [];
    this.corridorInteractables = [];
  }

  public preload(): void {
    prepareWorldAssets(this);
  }


  public create(): void {
    this.physics.world.gravity.y = 0;
    if (this.sceneData.mode === 'map') this.createMap(); else this.createCorridor();
    this.createInput();
    this.createPlayer();
    this.createInteractionBubble();
    this.guide = new LevelGuide(this);
    this.setGuide(this.guideText || '使用方向键或 WASD 移动');
    if (this.sceneData.notice) this.guide.setText(this.sceneData.notice);
  }

  private createInteractionBubble(): void {
    const background = this.add
      .rectangle(0, -22, 224, 44, 0x1a1014, 0.94)
      .setStrokeStyle(2, 0xf2dfb5, 0.95);
    const pointer = this.add.triangle(0, 0, -8, 0, 8, 0, 0, 9, 0x1a1014);
    const keyBadge = this.add
      .rectangle(-91, -22, 32, 26, 0xe5ad58)
      .setStrokeStyle(2, 0xf5efe1, 0.9);
    const keyText = this.add
      .text(-91, -22, 'E', {
        fontFamily: 'monospace',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#2b211b',
      })
      .setOrigin(0.5);
    this.promptBubbleText = this.add
      .text(-69, -22, '', {
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fff0c7',
      })
      .setOrigin(0, 0.5);
    this.promptBubble = this.add
      .container(0, 0, [pointer, background, keyBadge, keyText, this.promptBubbleText])
      .setDepth(140)
      .setVisible(false);
  }

  public update(_time: number): void {
    const left = this.cursors.left.isDown || this.keyA.isDown;
    const right = this.cursors.right.isDown || this.keyD.isDown;
    const up = this.cursors.up.isDown || this.keyW.isDown;
    const down = this.cursors.down.isDown || this.keyS.isDown;
    const direction = new Phaser.Math.Vector2(Number(right) - Number(left), Number(down) - Number(up));
    if (direction.lengthSq() > 0) {
      direction.normalize().scale(PLAYER_SPEED);
      this.player.setVelocity(direction.x, direction.y);
      if (direction.x !== 0) this.player.setFlipX(direction.x < 0);
    } else {
      this.player.setVelocity(0, 0);
    }
    if (this.time.now >= this.noticeUntil) {
      if (this.sceneData.mode === 'map') this.updateMapProximity(); else this.updateCorridorProximity();
    }
  }

  private createInput(): void {
    const keyboard = this.input.keyboard;
    if (!keyboard) throw new Error('探索场景需要键盘输入。');
    this.cursors = keyboard.createCursorKeys();
    keyboard.addCapture(['UP', 'DOWN', 'LEFT', 'RIGHT', 'W', 'A', 'S', 'D', 'E', 'ENTER']);
    this.keyW = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keyA = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyS = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keyD = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyE = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.keyEnter = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
  }

  private createPlayer(): void {
    const spawnX = this.sceneData.spawnX ?? (this.sceneData.mode === 'map' ? 640 : 120);
    const spawnY = this.sceneData.mode === 'map' ? 585 : 540;
    this.player = this.physics.add.sprite(spawnX, spawnY, PLAYER_TEXTURE_KEY);
    this.player.setDisplaySize(74, 82).setDepth(50).setCollideWorldBounds(true);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setSize(42, 58, false);
    body.setOffset(16, 24);
  }

  private createMap(): void {
    this.add.rectangle(0, 0, 1280, 720, 0xe7dfc0).setOrigin(0).setDepth(-30);
    this.add.rectangle(0, 0, 1280, 390, 0xf3e6bd).setOrigin(0).setDepth(-29);
    this.add.rectangle(0, 390, 1280, 330, 0x6f8f62).setOrigin(0).setDepth(-28);
    this.drawMapPathSegment(640, 585, 640, 470);
    this.drawMapPathSegment(640, 470, 225, 463);
    this.drawMapPathSegment(640, 470, 665, 408);
    this.drawMapPathSegment(640, 470, 1_035, 493);
    for (let x = 20; x < 1280; x += 90) this.add.rectangle(x, 548 + (x % 180 === 0 ? 18 : 0), 44, 10, 0x87a873).setDepth(-19);
    const statuses = this.sceneData.buildings ?? { 'phase-1': 'available', 'phase-2': 'locked', 'phase-3': 'locked' };
    WORLD_PHASES.forEach((phase) => {
      const status = statuses[phase.id];
      this.drawBuilding(phase, status);
      this.buildingPositions.push({ phaseId: phase.id, x: phase.mapX, y: phase.mapY + phase.height / 2 + 48, status });
    });
    MAP_INTERACTABLES.forEach((item) => this.drawInteractable(item));
    this.add.text(640, 40, 'Kiwi 的阶段旅程', { fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif', fontSize: '30px', fontStyle: 'bold', color: '#2b211b', stroke: '#f7eed1', strokeThickness: 4 }).setOrigin(0.5).setDepth(100);
    this.add.text(640, 79, '走进亮起的建筑，完成阶段内的所有关卡', { fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif', fontSize: '16px', color: '#5d4939' }).setOrigin(0.5).setDepth(100);
    this.guideText = '方向键 / WASD 移动 · 靠近亮起的建筑自动进入 · E 互动';
  }

  private drawMapPathSegment(x1: number, y1: number, x2: number, y2: number): void {
    const length = Phaser.Math.Distance.Between(x1, y1, x2, y2);
    const angle = Phaser.Math.Angle.Between(x1, y1, x2, y2);
    this.add.rectangle((x1 + x2) / 2, (y1 + y2) / 2, length, 54, 0xd8c194)
      .setRotation(angle)
      .setDepth(-20);
    this.add.rectangle((x1 + x2) / 2, (y1 + y2) / 2, length, 8, 0xc4aa7e)
      .setRotation(angle)
      .setAlpha(0.5)
      .setDepth(-19);
  }

  private drawBuilding(phase: PhaseDefinition, status: BuildingStatus): void {
    const locked = status === 'locked';
    const completed = status === 'completed';
    const bodyColor = locked ? 0x77706a : phase.color;
    const container = this.add.container(phase.mapX, phase.mapY).setDepth(1);
    const addRect = (
      x: number,
      y: number,
      width: number,
      height: number,
      color: number,
      alpha = 1,
    ): Phaser.GameObjects.Rectangle => {
      const rect = this.add.rectangle(x, y, width, height, color, alpha);
      container.add(rect);
      return rect;
    };
    const addText = (x: number, y: number, text: string, size: number, color: string): Phaser.GameObjects.Text => {
      const label = this.add.text(x, y, text, {
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        fontSize: `${size}px`,
        fontStyle: 'bold',
        color,
        stroke: '#2b211b',
        strokeThickness: 2,
      }).setOrigin(0.5);
      container.add(label);
      return label;
    };

    const halfW = phase.width / 2;
    const halfH = phase.height / 2;
    addRect(8, 10, phase.width, phase.height, 0x2b211b);
    addRect(0, 0, phase.width, phase.height, bodyColor);

    if (phase.id === 'phase-1') {
      const brokenRoofA = addRect(-phase.width * 0.25, -halfH + 10, phase.width * 0.52, 34, 0x3b2b24);
      brokenRoofA.setAngle(-4);
      const brokenRoofB = addRect(phase.width * 0.28, -halfH + 20, phase.width * 0.42, 30, 0x3b2b24);
      brokenRoofB.setAngle(7);
      addRect(0, -10, phase.width - 34, 70, 0xf0dfb3);
      for (let index = -1; index <= 1; index += 1) {
        addRect(index * 56, -10, 28, 48, 0x5d4939);
        addRect(index * 56, -10, 16, 32, 0x6c8b90);
        addRect(index * 56, -10, 40, 5, 0x8d5c3f).setAngle(index % 2 === 0 ? 28 : -25);
      }
      addRect(-halfW + 35, halfH - 58, 18, 100, 0x4b2f2a).setAngle(4);
      addRect(halfW - 34, halfH - 15, 22, 25, 0x4b2f2a);
      addRect(-25, halfH - 35, 74, 72, 0x2b211b).setAngle(-2);
      addRect(-25, halfH - 37, 58, 58, 0x664236).setAngle(-2);
      addRect(55, 15, 12, 66, 0xe7d4ad, 0.65).setAngle(20);
      addRect(78, -32, 9, 38, 0xe7d4ad, 0.5).setAngle(-14);
      addText(0, 72, '危房', 14, '#f0dfb3');
      this.tweens.add({ targets: container, angle: { from: -1.8, to: 0.5 }, duration: 1_800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (phase.id === 'phase-2') {
      addRect(0, -halfH + 14, phase.width + 10, 30, 0x3b2b24);
      addRect(-phase.width * 0.23, -halfH - 10, phase.width * 0.48, 26, 0x3b2b24).setAngle(-3);
      addRect(0, 16, phase.width - 28, 74, 0xe7d4ad);
      for (let index = -2; index <= 2; index += 1) addRect(index * 38, 16, 20, 50, 0x6b6d63);
      addRect(0, 86, phase.width - 36, 20, 0xe5ad58);
      addText(0, 86, '修补中', 14, '#2b211b');
      addRect(-halfW + 12, -5, 8, halfH + 76, 0x725039);
      addRect(halfW - 12, -5, 8, halfH + 76, 0x725039);
      for (let y = -halfH + 35; y < halfH; y += 44) addRect(0, y, phase.width - 18, 6, 0x725039);
      addRect(-halfW + 42, halfH + 6, 58, 10, 0x2b211b).setAngle(-34);
      addRect(-halfW + 42, -25, 10, 118, 0x8a6042);
      addRect(-halfW + 42, -72, 10, 20, 0x8a6042);
      addRect(25, halfH - 37, 64, 62, 0x2b211b);
      addRect(25, halfH - 39, 50, 50, 0x725039);
      addRect(88, 10, 28, 64, 0xc86f58, 0.72).setAngle(4);
    } else {
      addRect(0, -halfH + 13, phase.width + 16, 34, 0x3b2b24);
      addRect(-phase.width * 0.3, -halfH - 4, 18, 22, 0x3b2b24);
      addRect(phase.width * 0.3, -halfH - 4, 18, 22, 0x3b2b24);
      addRect(0, 18, phase.width - 28, 76, 0xf5efe1);
      for (let index = -2; index <= 2; index += 1) addRect(index * 38, 18, 20, 54, 0x7da3a6);
      addRect(-halfW + 22, 10, 22, halfH + 35, 0xf0dfb3);
      addRect(halfW - 22, 10, 22, halfH + 35, 0xf0dfb3);
      addRect(0, halfH - 38, 76, 66, 0x2b211b);
      addRect(0, halfH - 40, 60, 56, 0x4f7045);
      addRect(0, -90, 152, 18, 0xe5ad58);
      addText(0, -90, '阶段 III', 13, '#2b211b');
      const lightA = this.add.circle(-84, -18, 5, 0xf7e39d);
      const lightB = this.add.circle(84, -18, 5, 0xf7e39d);
      container.add([lightA, lightB]);
      addRect(-halfW + 7, halfH - 24, 34, 48, 0x5d8b55);
      addRect(halfW - 7, halfH - 24, 34, 48, 0x5d8b55);
    }

    if (locked) {
      addRect(0, 30, phase.width + 8, phase.height + 8, 0x141218, 0.42);
      addText(0, 22, 'LOCK', 28, '#d8c194');
    } else if (completed) {
      addText(0, 22, '✓', 54, '#f5efe1');
    }

    const top = phase.mapY - phase.height / 2;
    this.add.text(phase.mapX, top - 30, phase.buildingName, { fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif', fontSize: '22px', fontStyle: 'bold', color: locked ? '#756b61' : '#2b211b', stroke: '#f7eed1', strokeThickness: 4 }).setOrigin(0.5).setDepth(9);
  }

  private drawInteractable(item: MapInteractable): void {
    const dark = 0x2b211b;
    if (item.id === 'sign') {
      this.add.rectangle(item.x, item.y + 8, 9, 48, dark).setDepth(8);
      this.add.rectangle(item.x, item.y - 10, 52, 28, 0xe7d4ad).setStrokeStyle(3, dark).setDepth(9);
      this.add.rectangle(item.x - 7, item.y - 10, 24, 4, 0x9c4938).setDepth(10);
      this.add.triangle(item.x + 21, item.y - 10, 0, -7, 9, 0, 0, 7, 0x9c4938).setDepth(10);
    } else if (item.id === 'mailbox') {
      this.add.rectangle(item.x, item.y + 12, 8, 38, dark).setDepth(8);
      this.add.rectangle(item.x, item.y - 8, 42, 38, 0xb0513e).setStrokeStyle(3, dark).setDepth(9);
      this.add.rectangle(item.x, item.y - 15, 28, 5, dark).setDepth(10);
      this.add.rectangle(item.x + 22, item.y - 18, 4, 28, 0xe5ad58).setDepth(9);
      this.add.rectangle(item.x + 27, item.y - 18, 12, 9, 0xe5ad58).setDepth(9);
    } else if (item.id === 'bench') {
      this.add.rectangle(item.x, item.y - 18, 68, 8, 0x8a6042).setStrokeStyle(2, dark).setDepth(8);
      this.add.rectangle(item.x, item.y + 2, 72, 12, 0xb87a4c).setStrokeStyle(2, dark).setDepth(9);
      this.add.rectangle(item.x - 23, item.y + 18, 6, 20, dark).setDepth(8);
      this.add.rectangle(item.x + 23, item.y + 18, 6, 20, dark).setDepth(8);
    } else {
      this.add.ellipse(item.x, item.y + 12, 68, 25, 0x6f7774).setStrokeStyle(3, dark).setDepth(7);
      this.add.ellipse(item.x, item.y + 8, 56, 17, 0x8fc7c0).setDepth(8);
      this.add.rectangle(item.x, item.y - 2, 10, 32, 0xb7aca0).setStrokeStyle(2, dark).setDepth(9);
      this.add.ellipse(item.x, item.y + 13, 18, 7, 0xe7f5f2).setDepth(10);
      this.add.circle(item.x - 15, item.y - 10, 3, 0x8fc7c0).setDepth(10);
      this.add.circle(item.x + 12, item.y - 16, 2, 0x8fc7c0).setDepth(10);
    }
    this.add.text(item.x, item.y - 42, item.label, {
      fontFamily: '"Microsoft YaHei", sans-serif', fontSize: '12px', color: '#3b2b24', stroke: '#f7eed1', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(11);
  }

  private createCorridor(): void {
    const phase = this.sceneData.phase;
    if (!phase) throw new Error('建筑通道缺少阶段配置。');
    this.add.rectangle(0, 0, 1280, 720, 0x171422).setOrigin(0).setDepth(-30);
    this.add.rectangle(0, 0, 1280, 170, phase.corridorColor).setOrigin(0).setDepth(-29);
    this.add.rectangle(0, 170, 1280, 310, 0x332c32).setOrigin(0).setDepth(-28);
    this.add.rectangle(0, 480, 1280, 240, 0x211d25).setOrigin(0).setDepth(-27);
    for (let x = 20; x < 1280; x += 76) this.add.rectangle(x, 482, 64, 5, 0x544b54).setOrigin(0, 0.5).setDepth(-20);
    for (let x = 12; x < 1280; x += 120) this.add.rectangle(x, 190, 5, 280, 0x544b54).setOrigin(0, 0.5).setDepth(-20);
    this.add.text(640, 55, phase.buildingName, { fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif', fontSize: '30px', fontStyle: 'bold', color: '#fff0c7', stroke: '#1a1014', strokeThickness: 4 }).setOrigin(0.5).setDepth(100);
    this.add.text(640, 94, `${phase.shortName}主题通道 · 进入已经亮起的关卡门`, { fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif', fontSize: '16px', color: '#e5ad58' }).setOrigin(0.5).setDepth(100);
    this.add.text(34, 610, '← 返回地图', { fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif', fontSize: '16px', color: '#d8c194' }).setDepth(100);
    const gates = this.sceneData.gates ?? [];
    gates.forEach((gate, index) => {
      this.drawGate(gate, index);
      this.gatePositions.push({ levelId: gate.levelId, x: gate.x, status: gate.status });
    this.corridorInteractables = [...CORRIDOR_INTERACTABLES[phase.id]];
    this.corridorInteractables.forEach((item) => this.drawCorridorInteractable(item));
    });
    this.guideText = '向右行走，靠近当前亮起的关卡门会自动进入';
  }

  private drawGate(gate: GateView, index: number): void {
    const available = gate.status === 'available';
    const completed = gate.status === 'completed';
    const color = available ? 0xe5ad58 : completed ? 0x6f9f62 : 0x56535b;
    this.add.rectangle(gate.x, 390, 128, 360, 0x17141b).setDepth(1);
    this.add.rectangle(gate.x, 400, 104, 320, color, available ? 0.9 : 0.58).setDepth(2);
    this.add.rectangle(gate.x, 410, 66, 270, 0x231c22).setDepth(3);
    this.add.rectangle(gate.x, 555, 96, 18, color, 0.16).setDepth(3);
    this.add.rectangle(gate.x, 555, 86, 10, color).setDepth(4);
    this.add.circle(gate.x + 23, 330, 5, available ? 0xf5efe1 : 0x8a817d).setDepth(4);
    this.add.text(gate.x, 170, `关卡 ${index + 1}`, { fontFamily: '"Microsoft YaHei", sans-serif', fontSize: '14px', color: '#d8c194' }).setOrigin(0.5).setDepth(5);
    this.add.text(gate.x, 193, gate.title, { fontFamily: '"Microsoft YaHei", sans-serif', fontSize: '19px', fontStyle: 'bold', color: available ? '#fff0c7' : '#a49ca4', stroke: '#1a1014', strokeThickness: 3 }).setOrigin(0.5).setDepth(5);
    this.add.text(gate.x, 225, completed ? '已完成' : available ? '进入关卡' : '尚未解锁', { fontFamily: '"Microsoft YaHei", sans-serif', fontSize: '13px', color: completed ? '#a9d293' : available ? '#e5ad58' : '#8a817d' }).setOrigin(0.5).setDepth(5);
    if (completed) this.drawGateEgg(gate);
  }

  private drawCorridorInteractable(item: CorridorInteractable): void {
    const dark = 0x2b211b;
    if (item.kind === 'block') {
      this.add.rectangle(item.x, item.y, 42, 30, dark).setDepth(8);
      this.add.rectangle(item.x, item.y, 34, 22, 0xc86f58).setDepth(9);
      this.add.text(item.x, item.y, 'JUMP', { fontFamily: 'monospace', fontSize: '9px', color: '#f5efe1' }).setOrigin(0.5).setDepth(10);
    } else if (item.kind === 'book') {
      this.add.rectangle(item.x, item.y, 48, 28, dark).setDepth(8);
      this.add.rectangle(item.x - 11, item.y, 20, 22, 0xf0dfb3).setDepth(9);
      this.add.rectangle(item.x + 11, item.y, 20, 22, 0xf0dfb3).setDepth(9);
    } else if (item.kind === 'clock') {
      this.add.circle(item.x, item.y, 18, dark).setDepth(8);
      this.add.circle(item.x, item.y, 13, 0xe7d4ad).setDepth(9);
      this.add.rectangle(item.x, item.y - 4, 3, 10, dark).setDepth(10);
      this.add.rectangle(item.x + 4, item.y, 8, 3, dark).setDepth(10);
    } else if (item.kind === 'files') {
      for (let index = 0; index < 4; index += 1) this.add.rectangle(item.x, item.y - index * 5, 50, 8, index % 2 ? 0xf0dfb3 : 0xe7d4ad).setStrokeStyle(2, dark).setDepth(8 + index);
    } else if (item.kind === 'bag') {
      this.add.rectangle(item.x, item.y + 4, 42, 34, 0xb0513e).setStrokeStyle(3, dark).setDepth(8);
      this.add.rectangle(item.x, item.y - 16, 22, 14, dark).setStrokeStyle(3, dark).setDepth(8);
      this.add.text(item.x, item.y + 5, '¥', { fontFamily: 'monospace', fontSize: '18px', color: '#f5efe1' }).setOrigin(0.5).setDepth(9);
    } else if (item.kind === 'flag') {
      this.add.rectangle(item.x - 18, item.y, 4, 52, dark).setDepth(8);
      this.add.rectangle(item.x, item.y - 18, 34, 24, 0xf5efe1).setStrokeStyle(2, dark).setDepth(9);
      this.add.rectangle(item.x - 7, item.y - 18, 7, 7, dark).setDepth(10);
      this.add.rectangle(item.x + 7, item.y - 12, 7, 7, dark).setDepth(10);
    } else if (item.kind === 'lantern') {
      this.add.rectangle(item.x, item.y - 28, 3, 22, dark).setDepth(8);
      this.add.circle(item.x, item.y, 20, 0x8fc7c0, 0.55).setDepth(8);
      this.add.circle(item.x, item.y, 13, 0xe7d4ad).setStrokeStyle(3, dark).setDepth(9);
      this.add.circle(item.x - 4, item.y - 3, 2, dark).setDepth(10);
      this.add.circle(item.x + 4, item.y - 3, 2, dark).setDepth(10);
    } else {
      this.add.rectangle(item.x, item.y, 54, 7, dark).setDepth(8);
      this.add.rectangle(item.x - 23, item.y, 14, 24, 0x56535b).setStrokeStyle(2, dark).setDepth(9);
      this.add.rectangle(item.x + 23, item.y, 14, 24, 0x56535b).setStrokeStyle(2, dark).setDepth(9);
    }
    this.add.text(item.x, item.y - 38, item.label, {
      fontFamily: '"Microsoft YaHei", sans-serif', fontSize: '12px', color: '#d8c194', stroke: '#171422', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(11);
  }

  private drawGateEgg(gate: GateView): void {
    const colors = [0xe5ad58, 0xc86f58, 0x6f9f62, 0x7da3a6, 0xf0dfb3, 0xb0513e, 0x8fc7c0, 0xd6a84f];
    const color = colors[this.gatePositions.length % colors.length] ?? 0xe5ad58;
    this.add.ellipse(gate.x + 72, 570, 22, 28, color).setStrokeStyle(3, 0x171422).setDepth(12);
    this.add.circle(gate.x + 67, 565, 3, 0xf5efe1).setDepth(13);
    this.add.circle(gate.x + 78, 575, 2, 0x171422).setDepth(13);
    this.add.text(gate.x + 72, 545, '?', {
      fontFamily: 'monospace', fontSize: '13px', fontStyle: 'bold', color: '#fff0c7', stroke: '#171422', strokeThickness: 2,
    }).setOrigin(0.5).setDepth(13);
  }

  private updateMapProximity(): void {
    if (this.interactionLocked) return;
    const nearBuilding = this.buildingPositions.find((building) => Phaser.Math.Distance.Between(this.player.x, this.player.y, building.x, building.y) < 74);
    if (nearBuilding) {
      this.hideInteractionBubble();
      if (nearBuilding.status === 'locked') { this.showNotice('这栋建筑尚未解锁，请先完成上一阶段'); return; }
      this.interactionLocked = true;
      this.sceneData.onBuildingEnter?.(nearBuilding.phaseId);
      return;
    }
    const nearItem = MAP_INTERACTABLES.find((item) => Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y) < 55);
    if (nearItem) {
      this.showInteractionBubble(nearItem.x, nearItem.y - 28, nearItem.label);
      if (Phaser.Input.Keyboard.JustDown(this.keyE) || Phaser.Input.Keyboard.JustDown(this.keyEnter)) this.showNotice(nearItem.message);
      return;
    }
    this.hideInteractionBubble();
    this.setGuide(this.guideText);
  }

  private updateCorridorProximity(): void {
    if (this.interactionLocked) return;
    if (this.player.x < 48 && !this.returningToMap) { this.returningToMap = true; this.sceneData.onMapReturn?.(); return; }

    const nearEgg = this.gatePositions.find((gate) =>
      gate.status === 'completed' &&
      Phaser.Math.Distance.Between(this.player.x, this.player.y, gate.x + 72, 570) < 58,
    );
    if (nearEgg) {
      this.showInteractionBubble(nearEgg.x + 72, 543, '查看彩蛋');
      if (Phaser.Input.Keyboard.JustDown(this.keyE) || Phaser.Input.Keyboard.JustDown(this.keyEnter)) {
        this.showNotice(`彩蛋：${getLevelEgg(nearEgg.levelId).message}`);
      }
      return;
    }

    const nearItem = this.corridorInteractables.find((item) =>
      Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y) < 54,
    );
    if (nearItem) {
      this.showInteractionBubble(nearItem.x, nearItem.y - 38, nearItem.label);
      if (Phaser.Input.Keyboard.JustDown(this.keyE) || Phaser.Input.Keyboard.JustDown(this.keyEnter)) {
        this.showNotice(nearItem.message);
      }
      return;
    }

    this.hideInteractionBubble();
    const nearGate = this.gatePositions.find((gate) => Phaser.Math.Distance.Between(this.player.x, this.player.y, gate.x, 540) < 85);
    if (!nearGate) { this.setGuide(this.guideText); return; }
    if (nearGate.status === 'locked') { this.setGuide('这扇门尚未解锁，请先完成前面的关卡'); return; }
    if (!this.isPlayerFullyInsideGate(nearGate.x)) { this.setGuide('继续向前，整个身体进入门口后才会触发关卡'); return; }
    if (nearGate.status === 'completed') {
      this.showInteractionBubble(nearGate.x, 210, '再次挑战');
      if (Phaser.Input.Keyboard.JustDown(this.keyE) || Phaser.Input.Keyboard.JustDown(this.keyEnter)) {
        this.interactionLocked = true;
        this.sceneData.onGateEnter?.(nearGate.levelId);
      }
      return;
    }
    this.interactionLocked = true;
    this.sceneData.onGateEnter?.(nearGate.levelId);
  }

  private isPlayerFullyInsideGate(gateX: number): boolean {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const triggerLeft = gateX - 60;
    const triggerRight = gateX + 60;
    const triggerTop = 510;
    const triggerBottom = 600;
    return body.left >= triggerLeft &&
      body.right <= triggerRight &&
      body.top >= triggerTop &&
      body.bottom <= triggerBottom;
  }
  private showInteractionBubble(x: number, y: number, label: string): void {
    const wasVisible = this.promptBubble.visible;
    this.promptBubbleText.setText(label);
    this.promptBubble.setPosition(x, y).setVisible(true);
    if (!wasVisible || this.promptBubbleLabel !== label) {
      this.promptBubbleLabel = label;
      this.tweens.killTweensOf(this.promptBubble);
      this.promptBubble.setScale(0.82);
      this.tweens.add({
        targets: this.promptBubble,
        scaleX: 1,
        scaleY: 1,
        duration: 130,
        ease: 'Back.easeOut',
      });
    }
  }

  private hideInteractionBubble(): void {
    if (!this.promptBubble.visible) {
      return;
    }
    this.promptBubble.setVisible(false);
    this.promptBubbleLabel = '';
  }

  private showNotice(message: string): void { this.noticeUntil = this.time.now + 2_200; this.hideInteractionBubble(); this.guide.setText(message); }
  private setGuide(text: string): void { if (!text.startsWith('按 E')) this.guideText = text; this.guide.setText(text); }
}
