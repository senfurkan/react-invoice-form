import { describe, expect, it } from 'vitest'
import { errorTranslationKey } from './errorTranslationKey.ts'

describe('errorTranslationKey', () => {
  it('returns undefined when there is no error', () => {
    expect(errorTranslationKey(undefined)).toBeUndefined()
  })

  it('returns the message when it is a translation key', () => {
    expect(
      errorTranslationKey({ message: 'validation.issueDate.required' }),
    ).toBe('validation.issueDate.required')
  })

  it.each([{ message: 'Invalid input' }, { message: undefined }, {}])(
    'returns the generic key for the error %j',
    (error) => {
      expect(errorTranslationKey(error)).toBe('validation.unknown')
    },
  )
})
