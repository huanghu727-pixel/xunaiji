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
    cardY: 210,
    cardWidth: 900,
    cardHeight: 100,
  },
  options: {
    width: 380,
    height: 130,
    positions: [
      { x: 360, y: 375 },
      { x: 790, y: 375 },
      { x: 360, y: 535 },
      { x: 790, y: 535 },
    ],
  },
  damage: {
    requiredScars: 4,
    failureDelayMs: 450,
  },
  ui: {
    panelX: 36,
    panelY: 82,
    panelImageX: 16,
    panelImageY: 74,
    panelWidth: 320,
    panelHeight: 82,
    scarIconSize: 24,
    scarIconGap: 8,
    scarIconTextGap: 24,
  },
} as const;
