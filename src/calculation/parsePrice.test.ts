import { describe, expect, it } from 'vitest'
import { parsePriceToKurus } from './parsePrice.ts'

describe('parsePriceToKurus', () => {
  it.each([
    ['1250', 125000],
    ['1250,5', 125050],
    ['1250.50', 125050],
    ['0,05', 5],
    ['0', 0],
    ['19,99', 1999],
    ['1,15', 115],
  ])('converts "%s" to %i kuruş', (text, expectedKurus) => {
    expect(parsePriceToKurus(text)).toBe(expectedKurus)
  })

  it('ignores spaces at the start and end', () => {
    expect(parsePriceToKurus('  1250,50 ')).toBe(125050)
  })

  it.each([
    '',
    '   ',
    '1.250',
    '1.250,50',
    '1,250.50',
    '12,345',
    ',50',
    '12,',
    '-5',
    '+5',
    '1e3',
    '₺100',
    '12 50',
    'abc',
  ])('rejects "%s"', (text) => {
    expect(parsePriceToKurus(text)).toBeNull()
  })

  it('accepts the largest safe integer', () => {
    expect(parsePriceToKurus('90071992547409,91')).toBe(9007199254740991)
  })

  it('rejects a price above the largest safe integer', () => {
    expect(parsePriceToKurus('90071992547409,92')).toBeNull()
  })
})
