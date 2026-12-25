export const LEVEL_THREE_CONFIG = {
  targetHoldMs: 30_000,
  closure: {
    initialRatePerSecond: 0.12,
    rateIncreasePerStage: 0.16,
    stageIntervalMs: 4_000,
    maxStage: 10,
    clickRelief: 0.32,
    clickCooldownMs: 220,
  },
  eye: {
    centerX: 640,
    centerY: 352,
    openTopY: 282,
    openBottomY: 422,
  },
  ui: {
    panelX: 28,
    panelY: 82,
  },
} as const;