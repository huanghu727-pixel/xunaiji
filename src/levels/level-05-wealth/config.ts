export const LEVEL_FIVE_CONFIG = {
  targetHoldMs: 10_000,
  stats: {
    initialDebt: 12,
    debtDecayPerSecond: 1.8,
    purchaseDebtGain: 6,
    debtLimit: 20,
    displayMax: 20,
  },
  health: {
    initial: 50,
    max: 100,
    drainPerSecond: 6,
    purchaseHeal: 18,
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
    panelX: 810,
    panelY: 166,
    barX: 980,
    barWidth: 300,
    healthBarY: 340,
    debtBarY: 430,
  },
} as const;
