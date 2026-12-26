import Phaser from 'phaser';

export const PIXEL_COLORS = {
  ink: '#211913',
  inkSoft: '#4a3528',
  paper: '#f6f0e2',
  paperShade: '#dfcea9',
  cream: '#ead7ad',
  sky: '#fbf8ec',
  brown: '#915a37',
  brownLight: '#bc7d50',
  brownDark: '#63381f',
  beak: '#f4d59d',
  beakShade: '#cf9f65',
  salmon: '#c96f57',
  salmonDark: '#9c4938',
  red: '#a74435',
  olive: '#6f8f50',
  green: '#8dab62',
  gray: '#a8a9aa',
  grayLight: '#d0d0cb',
  grayDark: '#68696d',
  teal: '#4f8f7c',
  blue: '#8db8c5',
  white: '#fffdf4',
  amber: '#edbf62',
  danger: '#b84d42',
} as const;

type PixelDraw = (context: CanvasRenderingContext2D, width: number, height: number) => void;

/** Creates a low-resolution CanvasTexture and uses nearest-neighbour scaling. */
export function createPixelTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: PixelDraw,
): void {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) return;
  const context = texture.getContext();
  context.imageSmoothingEnabled = false;
  context.clearRect(0, 0, width, height);
  draw(context, width, height);
  texture.refresh();
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

/** 20x22 logical-pixel bird; callers scale it 4x or more with nearest filtering. */
export function drawPixelBird(
  context: CanvasRenderingContext2D,
  x = 0,
  y = 0,
  scale = 1,
  facing: 1 | -1 = 1,
): void {
  const set = (color: string): void => { context.fillStyle = color; };
  const rect = (rx: number, ry: number, rw: number, rh: number): void => {
    context.fillRect(x + (facing === 1 ? rx : 20 - rx - rw) * scale, y + ry * scale, rw * scale, rh * scale);
  };

  set(PIXEL_COLORS.ink);
  rect(6, 1, 8, 2); rect(4, 3, 12, 2); rect(3, 5, 14, 6); rect(2, 11, 16, 7); rect(3, 18, 14, 2);
  rect(6, 20, 2, 2); rect(12, 20, 2, 2); rect(14, 8, 4, 2); rect(15, 10, 3, 3);

  set(PIXEL_COLORS.brown);
  rect(7, 3, 6, 2); rect(5, 5, 10, 5); rect(4, 10, 12, 7); rect(5, 17, 10, 2);
  set(PIXEL_COLORS.brownLight);
  rect(7, 4, 3, 4); rect(5, 11, 3, 4); rect(8, 15, 4, 3);
  set(PIXEL_COLORS.brownDark);
  rect(13, 7, 3, 7); rect(5, 18, 10, 1);

  set(PIXEL_COLORS.beak);
  rect(15, 9, 4, 3); rect(16, 11, 2, 2);
  set(PIXEL_COLORS.beakShade);
  rect(16, 11, 3, 1);

  set(PIXEL_COLORS.white); rect(12, 5, 3, 2);
  set(PIXEL_COLORS.ink); rect(14, 5, 1, 2);

  set(PIXEL_COLORS.ink); rect(6, 20, 3, 2); rect(12, 20, 3, 2);
  set(PIXEL_COLORS.amber); rect(5, 20, 4, 1); rect(12, 20, 4, 1);
}