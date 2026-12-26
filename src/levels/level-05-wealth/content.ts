export interface ProductContent {
  readonly id: string;
  readonly label: string;
  readonly debtGain: number;
}

export const PRODUCTS = [
  { id: 'product-jacket', label: '复古外套', debtGain: 6 },
  { id: 'product-mug', label: '手作陶杯', debtGain: 6 },
  { id: 'product-bag', label: '通勤提包', debtGain: 6 },
  { id: 'product-towel', label: '柔软毛巾', debtGain: 6 },
] as const satisfies readonly ProductContent[];
