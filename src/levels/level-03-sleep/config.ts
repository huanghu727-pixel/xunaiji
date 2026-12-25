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
    x: 930,
    y: 610,
    displayWidth: 700,
    displayHeight: 420,
  },
  blanket: {
    x: 1_000,
    y: 580,
    displayWidth: 500,
    displayHeight: 260,
  },
  head: {
    x: 720,
    y: 370,
    displayWidth: 400,
    displayHeight: 260,
  },
  eye: {
    centerX: 700,
    centerY: 338,
    openTopY: 299,
    openBottomY: 377,
    lowerLidTravelPx: 55,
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
