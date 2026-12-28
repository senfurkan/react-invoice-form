// Percentages.
export const VAT_RATES = [1, 10, 20] as const

export type VatRate = (typeof VAT_RATES)[number]
