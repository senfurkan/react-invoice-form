import type { VatRate } from './vatRate.ts'

export interface InvoiceLine {
  quantity: number
  /** Excluding VAT. */
  unitPriceKurus: number
  vatRate: VatRate
}

export interface LineTotals {
  netKurus: number
  vatKurus: number
  grossKurus: number
}

export interface InvoiceTotals {
  subtotalKurus: number
  totalVatKurus: number
  grandTotalKurus: number
}

// These functions expect valid input: the quantity is a positive integer and the
// unit price is a non-negative integer. Validation belongs to the form schema.

export function calculateLineTotals(line: InvoiceLine): LineTotals {
  const netKurus = line.quantity * line.unitPriceKurus
  // Multiply before dividing, so that only the last step can leave integers.
  const vatKurus = roundToKurus((netKurus * line.vatRate) / 100)
  return { netKurus, vatKurus, grossKurus: netKurus + vatKurus }
}

export function calculateInvoiceTotals(
  lines: readonly InvoiceLine[],
): InvoiceTotals {
  let subtotalKurus = 0
  let totalVatKurus = 0
  // VAT is rounded for each line and then added up, so that the total always
  // matches the sum of the VAT amounts shown on the lines.
  for (const line of lines) {
    const { netKurus, vatKurus } = calculateLineTotals(line)
    subtotalKurus += netKurus
    totalVatKurus += vatKurus
  }
  return {
    subtotalKurus,
    totalVatKurus,
    grandTotalKurus: subtotalKurus + totalVatKurus,
  }
}

// Rounds to the nearest kuruş; half a kuruş rounds up.
function roundToKurus(amountKurus: number): number {
  return Math.round(amountKurus)
}
