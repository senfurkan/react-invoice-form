import { describe, expect, it } from 'vitest'
import { emptyItem } from './defaultValues.ts'
import { hasIncompleteItems } from './hasIncompleteItems.ts'

const validItem = {
  description: 'Defter',
  quantity: '3',
  unitPrice: '1250,50',
  vatRate: '20',
}

describe('hasIncompleteItems', () => {
  it('ignores the untouched empty item', () => {
    expect(hasIncompleteItems([emptyItem])).toBe(false)
  })

  it('reports an item with only the description filled in', () => {
    expect(hasIncompleteItems([{ ...emptyItem, description: 'Defter' }])).toBe(
      true,
    )
  })

  it('reports an item with a thousands separator in the price', () => {
    expect(hasIncompleteItems([{ ...validItem, unitPrice: '1.250' }])).toBe(
      true,
    )
  })

  it('reports an item with an empty price and a changed quantity', () => {
    expect(hasIncompleteItems([{ ...emptyItem, quantity: '2' }])).toBe(true)
  })

  it('ignores an untouched item next to a valid one', () => {
    expect(hasIncompleteItems([validItem, emptyItem])).toBe(false)
  })
})
