export const LEVEL_THREE_CONFIG = {
  targetHoldMs: 15_000,
  closure: {
    initialRatePerSecond: 0.12,
    rateIncreasePerStage: 0.16,
    stageIntervalMs: 4_000,
    maxStage: 10,
    clickRelief: 0.32,
    clickCooldownMs: 220,
  },
  bed: {
    x: 640,
    y: 710,
    displayWidth: 520,
    displayHeight: 520,
  },
  blanket: {
    x: 640,
    y: 690,
    displayWidth: 420,
    displayHeight: 320,
  },
  head: {
    x: 640,
    y: 350,
    displayWidth: 400,
    displayHeight: 260,
  },
  eye: {
    centerX: 620,
    centerY: 318,
  },
  ui: {
    panelImageX: 16,
    panelImageY: 118,
    panelWidth: 380,
    panelHeight: 110,
    panelX: 40,
    panelY: 140,
  },
} as const;
