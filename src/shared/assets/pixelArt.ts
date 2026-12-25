import type Phaser from 'phaser';

export const PIXEL_PALETTE = {
  ink: 0x211913,
  inkSoft: 0x4a3528,
  paper: 0xf5efe1,
  paperShade: 0xd9c7a8,
  cream: 0xe7d4ad,
  sky: 0xfaf8ef,
  brown: 0x8f5836,
  brownLight: 0xb9794f,
  brownDark: 0x60371f,
  beak: 0xf1d09a,
  beakShade: 0xc99b62,
  salmon: 0xc86f58,
  red: 0x9c4938,
  olive: 0x6d8c4f,
  green: 0x88a75f,
  gray: 0xa8a8a8,
  grayLight: 0xc9c9c5,
  grayDark: 0x66676b,
  teal: 0x4f8f7c,
  blue: 0x86afbf,
  white: 0xfffdf3,
  amber: 0xe7b85d,
  danger: 0xb94d42,
} as const;

/**
 * 占位无翼鸟统一样式：暖棕、块状轮廓、粗黑边、米色喙。
 * 正式共享角色接入后仍使用同一稳定 key。
 */
export function drawPixelBird(
  graphics: Phaser.GameObjects.Graphics,
  width = 80,
  height = 88,
): void {
  const sx = width / 80;
  const sy = height / 88;
  const rect = (x: number, y: number, w: number, h: number): void => {
    graphics.fillRect(Math.round(x * sx), Math.round(y * sy), Math.round(w * sx), Math.round(h * sy));
  };

  graphics.fillStyle(PIXEL_PALETTE.ink, 1);
  rect(21, 5, 37, 8);
  rect(14, 13, 51, 19);
  rect(10, 30, 59, 34);
  rect(15, 62, 49, 16);
  rect(24, 77, 9, 9);
  rect(48, 77, 9, 9);

  graphics.fillStyle(PIXEL_PALETTE.brown, 1);
  rect(26, 8, 27, 7);
  rect(18, 15, 43, 16);
  rect(14, 31, 51, 31);
  rect(18, 61, 43, 15);

  graphics.fillStyle(PIXEL_PALETTE.brownLight, 1);
  rect(29, 13, 19, 8);
  rect(23, 24, 14, 8);
  rect(23, 42, 13, 17);
  rect(24, 61, 12, 10);
  graphics.fillStyle(PIXEL_PALETTE.brownDark, 1);
  rect(53, 32, 10, 26);
  rect(17, 48, 8, 15);

  graphics.fillStyle(PIXEL_PALETTE.ink, 1);
  rect(54, 22, 8, 7);
  rect(59, 25, 14, 9);
  rect(52, 34, 15, 6);
  graphics.fillStyle(PIXEL_PALETTE.beak, 1);
  rect(59, 25, 19, 9);
  rect(53, 35, 17, 6);
  graphics.fillStyle(PIXEL_PALETTE.beakShade, 1);
  rect(64, 32, 13, 3);

  graphics.fillStyle(PIXEL_PALETTE.ink, 1);
  rect(46, 18, 11, 10);
  graphics.fillStyle(PIXEL_PALETTE.white, 1);
  rect(48, 19, 8, 6);
  graphics.fillStyle(PIXEL_PALETTE.ink, 1);
  rect(53, 21, 3, 3);

  graphics.fillStyle(PIXEL_PALETTE.ink, 1);
  rect(27, 83, 7, 5);
  rect(49, 83, 7, 5);
  graphics.fillStyle(PIXEL_PALETTE.amber, 1);
  rect(25, 85, 8, 3);
  rect(50, 85, 8, 3);
}

export function drawPixelPanel(
  graphics: Phaser.GameObjects.Graphics,
  width: number,
  height: number,
  fill = PIXEL_PALETTE.paper,
): void {
  graphics.fillStyle(PIXEL_PALETTE.ink, 1);
  graphics.fillRect(0, 0, width, height);
  graphics.fillStyle(fill, 1);
  graphics.fillRect(4, 4, Math.max(0, width - 8), Math.max(0, height - 8));
}