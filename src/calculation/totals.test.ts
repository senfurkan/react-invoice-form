import { describe, expect, it } from 'vitest'
import {
  calculateInvoiceTotals,
  calculateLineTotals,
  type InvoiceLine,
} from './totals.ts'

describe('calculateLineTotals', () => {
  it.each<{
    line: InvoiceLine
    netKurus: number
    vatKurus: number
    grossKurus: number
  }>([
    {
      line: { quantity: 3, unitPriceKurus: 124990, vatRate: 20 },
      netKurus: 374970,
      vatKurus: 74994,
      grossKurus: 449964,
    },
    {
      line: { quantity: 2, unitPriceKurus: 8550, vatRate: 10 },
      netKurus: 17100,
      vatKurus: 1710,
      grossKurus: 18810,
    },
    {
      line: { quantity: 4, unitPriceKurus: 4575, vatRate: 1 },
      netKurus: 18300,
      vatKurus: 183,
      grossKurus: 18483,
    },
  ])(
    'calculates $line.quantity × $line.unitPriceKurus kuruş at $line.vatRate%',
    ({ line, netKurus, vatKurus, grossKurus }) => {
      expect(calculateLineTotals(line)).toEqual({
        netKurus,
        vatKurus,
        grossKurus,
      })
    },
  )

  it.each([
    { netKurus: 5, vatKurus: 1, reason: 'half a kuruş rounds up' },
    { netKurus: 25, vatKurus: 3, reason: 'half a kuruş rounds up' },
    { netKurus: 33, vatKurus: 3, reason: 'below half rounds down' },
  ])(
    'rounds the 10% VAT of $netKurus kuruş to $vatKurus: $reason',
    ({ netKurus, vatKurus }) => {
      const totals = calculateLineTotals({
        quantity: 1,
        unitPriceKurus: netKurus,
        vatRate: 10,
      })
      expect(totals.vatKurus).toBe(vatKurus)
    },
  )
})

describe('calculateInvoiceTotals', () => {
  it('adds up lines with different VAT rates', () => {
    expect(
      calculateInvoiceTotals([
        { quantity: 3, unitPriceKurus: 124990, vatRate: 20 },
        { quantity: 2, unitPriceKurus: 8550, vatRate: 10 },
        { quantity: 4, unitPriceKurus: 4575, vatRate: 1 },
      ]),
    ).toEqual({
      subtotalKurus: 410370,
      totalVatKurus: 76887,
      grandTotalKurus: 487257,
    })
  })

  // Rounding once on the total (99 kuruş at 10%) would give 10.
  it('rounds VAT for each line before adding it up', () => {
    expect(
      calculateInvoiceTotals([
        { quantity: 1, unitPriceKurus: 33, vatRate: 10 },
        { quantity: 1, unitPriceKurus: 33, vatRate: 10 },
        { quantity: 1, unitPriceKurus: 33, vatRate: 10 },
      ]),
    ).toEqual({ subtotalKurus: 99, totalVatKurus: 9, grandTotalKurus: 108 })
  })

  it('returns zeros for an empty list', () => {
    expect(calculateInvoiceTotals([])).toEqual({
      subtotalKurus: 0,
      totalVatKurus: 0,
      grandTotalKurus: 0,
    })
  })

  it('does not change the input list', () => {
    const lines: InvoiceLine[] = [
      { quantity: 3, unitPriceKurus: 124990, vatRate: 20 },
      { quantity: 2, unitPriceKurus: 8550, vatRate: 10 },
    ]
    calculateInvoiceTotals(lines)
    expect(lines).toEqual([
      { quantity: 3, unitPriceKurus: 124990, vatRate: 20 },
      { quantity: 2, unitPriceKurus: 8550, vatRate: 10 },
    ])
  })
})
