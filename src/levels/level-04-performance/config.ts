export const LEVEL_FOUR_CONFIG = {
  targetHoldMs: 10_000,
  stack: {
    initialHeight: 0.48,
    growthPerSecond: 0.055,
    zeroGrowthMultiplier: 2.6,
    workStep: 0.22,
    safetyLine: 0.8,
    bottomY: 620,
    visualHeightPx: 480,
    sheetCount: 30,
    stackX: 430,
    stackWidth: 430,
  },
  button: {
    width: 280,
    height: 130,
    x: 960,
    y: 430,
  },
  worker: {
    x: 150,
    y: 620,
    displayWidth: 150,
    displayHeight: 165,
  },
  ui: {
    statusX: 36,
    statusY: 86,
    safetyLineX: 430,
    safetyLineWidth: 460,
  },
} as const;
