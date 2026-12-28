import { describe, expect, it } from 'vitest'
import { en } from './en.ts'
import { tr } from './tr.ts'
import { translate } from './translate.ts'

describe('translate', () => {
  it('returns the Turkish text', () => {
    expect(translate('tr', 'app.title')).toBe('Fatura oluştur')
  })

  it('returns the English text', () => {
    expect(translate('en', 'app.title')).toBe('Create invoice')
  })
})

describe.each([
  { name: 'Turkish', dictionary: tr },
  { name: 'English', dictionary: en },
])('$name dictionary', ({ dictionary }) => {
  it.each(Object.entries(dictionary))('has a text for "%s"', (_key, text) => {
    expect(text.trim()).not.toBe('')
  })
})
