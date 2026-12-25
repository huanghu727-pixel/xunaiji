export const LEVEL_EIGHT_CONFIG = {
  durationMs: 30_000,
  tremor: {
    initial: 20,
    growthPerSecond: 32,
    clickReduction: 7,
    clickCooldownMs: 120,
    failureThreshold: 100,
  },
  layout: {
    playerX: 510,
    playerY: 490,
    benchX: 640,
    benchY: 520,
    leftLegX: 790,
    rightLegX: 900,
    legY: 470,
    dumbbellX: 850,
    dumbbellY: 350,
  },
  ui: {
    panelX: 28,
    panelY: 82,
    meterX: 28,
    meterY: 170,
    meterWidth: 360,
  },
} as const;