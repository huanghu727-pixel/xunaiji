export const HAUNTED_MAP = [
  '11111111',
  '10000001',
  '10111111',
  '10100001',
  '10101101',
  '10000001',
  '10111101',
  '10001111',
  '11111111',
] as const;


export const LEVEL_SEVEN_CONFIG = {
  player: {
    startX: 1.5,
    startY: 1.5,
    startAngle: 0,
    moveSpeed: 1.35,
    turnSpeedRadiansPerSecond: Math.PI * 0.8,
    mouseTurnRadiansPerPixel: 0.006,
    collisionRadius: 0.18,
  },
  view: {
    fov: Math.PI / 3,
    rayCount: 80,
    canvasWidth: 1280,
    canvasHeight: 720,
  },
  courage: {
    max: 100,
    drainPerSecond: 1,
    ghostDamage: 18,
    collisionCooldownMs: 1_500,
  },
  ghosts: [
    { id: 'ghost-hall', centerX: 3.5, centerY: 1.5, amplitude: 1.9, speed: 0.62, phase: 0 },
    { id: 'ghost-corridor', centerX: 3.5, centerY: 5.5, amplitude: 2.1, speed: 0.48, phase: Math.PI },
  ],
  exit: {
    x: 6.5,
    y: 6.25,
    triggerRadius: 0.42,
    wallCellX: 6,
    wallCellY: 7,
  },
  ui: {
    panelX: 28,
    panelY: 82,
  },
} as const;
