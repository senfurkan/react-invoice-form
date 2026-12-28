import { describe, expect, it } from 'vitest'
import { formatPercent } from './formatPercent.ts'

describe('formatPercent', () => {
  it.each([
    { percent: 1, trText: '%1', enText: '1%' },
    { percent: 20, trText: '%20', enText: '20%' },
  ])(
    'formats $percent as $trText and $enText',
    ({ percent, trText, enText }) => {
      expect(formatPercent('tr', percent)).toBe(trText)
      expect(formatPercent('en', percent)).toBe(enText)
    },
  )
})
