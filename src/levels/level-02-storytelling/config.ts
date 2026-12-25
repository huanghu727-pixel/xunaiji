export const LEVEL_TWO_CONFIG = {
  worldWidth: 1280,
  worldHeight: 720,
  story: {
    displayDurationMs: 5_000,
    countdownIntervalMs: 1_000,
    bookX: 640,
    bookY: 350,
    bookWidth: 820,
    bookHeight: 380,
  },
  player: {
    x: 1_140,
    y: 610,
    displayWidth: 80,
    displayHeight: 88,
  },
  question: {
    cardX: 640,
    cardY: 135,
    cardWidth: 900,
    cardHeight: 100,
  },
  options: {
    width: 380,
    height: 130,
    positions: [
      { x: 360, y: 345 },
      { x: 790, y: 345 },
      { x: 360, y: 515 },
      { x: 790, y: 515 },
    ],
  },
  damage: {
    requiredScars: 4,
    failureDelayMs: 450,
  },
  ui: {
    panelX: 28,
    panelY: 82,
    scarIconSize: 24,
    scarIconGap: 8,
    scarIconTextGap: 24,
  },
} as const;