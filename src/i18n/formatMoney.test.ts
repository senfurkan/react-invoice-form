import { describe, expect, it } from 'vitest'
import { formatMoney } from './formatMoney.ts'

describe('formatMoney', () => {
  it.each([
    { kurus: 125050, trText: '₺1.250,50', enText: '₺1,250.50' },
    { kurus: 0, trText: '₺0,00', enText: '₺0.00' },
    { kurus: 5, trText: '₺0,05', enText: '₺0.05' },
    { kurus: 123456789, trText: '₺1.234.567,89', enText: '₺1,234,567.89' },
  ])(
    'formats $kurus kuruş as $trText and $enText',
    ({ kurus, trText, enText }) => {
      expect(formatMoney('tr', kurus)).toBe(trText)
      expect(formatMoney('en', kurus)).toBe(enText)
    },
  )
})
