export const LEVEL_FOUR_CONFIG = {
  targetHoldMs: 30_000,
  stack: {
    initialHeight: 0.52,
    growthPerSecond: 0.035,
    buttonStep: 0.15,
    safeMin: 0.35,
    safeMax: 0.75,
    bottomY: 620,
    visualHeightPx: 480,
    sheetCount: 60,
    stackX: 500,
    stackWidth: 380,
  },
  buttons: {
    width: 260,
    height: 120,
    addX: 970,
    addY: 330,
    removeX: 970,
    removeY: 520,
  },
  ui: {
    panelX: 28,
    panelY: 82,
    safeBandX: 500,
    dangerLineWidth: 440,
  },
} as const;