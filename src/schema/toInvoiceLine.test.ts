import { describe, expect, it } from 'vitest'
import { toInvoiceLine } from './toInvoiceLine.ts'

const item = {
  description: 'Defter',
  quantity: '3',
  unitPrice: '1250,50',
  vatRate: '20',
}

const line = { quantity: 3, unitPriceKurus: 125050, vatRate: 20 }

describe('toInvoiceLine', () => {
  it('converts a valid item', () => {
    expect(toInvoiceLine(item)).toStrictEqual(line)
  })

  it('converts an item with an empty description', () => {
    expect(toInvoiceLine({ ...item, description: '' })).toStrictEqual(line)
  })

  it.each([
    { reason: 'the quantity is empty', changes: { quantity: '' } },
    { reason: 'the quantity is zero', changes: { quantity: '0' } },
    {
      reason: 'the quantity is not a whole number',
      changes: { quantity: '1,5' },
    },
    { reason: 'the price is empty', changes: { unitPrice: '' } },
    {
      reason: 'the price has a thousands separator',
      changes: { unitPrice: '1.250' },
    },
    { reason: 'the VAT rate is not offered', changes: { vatRate: '18' } },
  ])('returns null when $reason', ({ changes }) => {
    expect(toInvoiceLine({ ...item, ...changes })).toBeNull()
  })
})
