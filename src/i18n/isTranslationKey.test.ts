import { describe, expect, it } from 'vitest'
import { isTranslationKey } from './isTranslationKey.ts'

describe('isTranslationKey', () => {
  it.each(['app.title', 'validation.dueDate.beforeIssueDate'])(
    'accepts the dictionary key "%s"',
    (text) => {
      expect(isTranslationKey(text)).toBe(true)
    },
  )

  it.each([
    { text: undefined, reason: 'there is no text' },
    { text: '', reason: 'it is empty' },
    { text: 'Invalid input', reason: 'it is a message, not a key' },
    { text: 'validation.dueDate', reason: 'it is only a part of a key' },
    // Every object inherits this name, but it is not in the dictionary.
    { text: 'toString', reason: 'it is an inherited property' },
  ])('rejects $text: $reason', ({ text }) => {
    expect(isTranslationKey(text)).toBe(false)
  })
})
