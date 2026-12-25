export const LEVEL_ONE_CONFIG = {
  worldWidth: 1280,
  worldHeight: 720,
  logicalUnitPx: 36,
  ground: {
    visualHeightPx: 100,
    surfaceY: 620,
  },
  player: {
    startX: 250,
    displayWidth: 80,
    displayHeight: 88,
    bodyWidth: 44,
    bodyHeight: 64,
    moveSpeed: 240,
  },
  lowObstacle: {
    x: 400,
    width: 80,
    heightUnits: 2,
  },
  highObstacle: {
    x: 760,
    width: 96,
    heightUnits: 11,
  },
  goal: {
    x: 1000,
    displayWidth: 90,
    displayHeight: 160,
    triggerWidth: 72,
    triggerHeight: 180,
  },
  jumpPractice: {
    initialHeightUnits: 3,
    maxHeightUnits: 10,
    pressesPerUpgrade: 5,
  },
  damage: {
    requiredScars: 3,
    recontactCooldownMs: 550,
    knockbackX: -220,
    knockbackY: -260,
  },
  ui: {
    panelX: 28,
    panelY: 82,
    scarIconSize: 24,
    scarIconGap: 8,
    scarIconTextGap: 24,
  },
} as const;