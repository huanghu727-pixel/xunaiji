export const LEVEL_FIVE_CONFIG = {
  targetDurationMs: 20_000,
  stats: {
    initialDebt: 20,
    initialLife: 45,
    debtDecayPerSecond: 2,
    lifeDecayPerSecond: 4,
    purchaseDebtGain: 12,
    purchaseLifeGain: 12,
    debtFailureThreshold: 100,
    lifeFailureThreshold: 0,
    displayMax: 120,
  },
  products: {
    width: 250,
    height: 150,
    positions: [
      { x: 220, y: 250 },
      { x: 530, y: 250 },
      { x: 220, y: 470 },
      { x: 530, y: 470 },
    ],
  },
  ui: {
    panelX: 800,
    panelY: 160,
    barX: 980,
    barWidth: 320,
    debtBarY: 360,
    lifeBarY: 470,
  },
} as const;