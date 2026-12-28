import { describe, expect, it } from 'vitest'
import { isValidTaxNumber, isValidTckn } from './checkDigits.ts'

describe('isValidTckn', () => {
  it.each([
    '12345678950',
    '10000000146',
    // The subtraction in the formula is negative for this number.
    '19090909018',
  ])('accepts "%s"', (text) => {
    expect(isValidTckn(text)).toBe(true)
  })

  it.each([
    { text: '10000000147', reason: 'the last digit is wrong' },
    { text: '10000000156', reason: 'the tenth digit is wrong' },
    { text: '11111111111', reason: 'both check digits are wrong' },
    { text: '01234567890', reason: 'the first digit is 0' },
    // Both check digits are correct, so only the first digit is wrong.
    { text: '00000000000', reason: 'the first digit is 0' },
    { text: '1234567895', reason: 'it is too short' },
    { text: '123456789500', reason: 'it is too long' },
    { text: '1234567895a', reason: 'it contains a letter' },
    { text: '', reason: 'it is empty' },
  ])('rejects "$text": $reason', ({ text }) => {
    expect(isValidTckn(text)).toBe(false)
  })
})

describe('isValidTaxNumber', () => {
  it.each(['1234567890', '1111111114'])('accepts "%s"', (text) => {
    expect(isValidTaxNumber(text)).toBe(true)
  })

  it.each([
    { text: '1234567899', reason: 'the check digit is wrong' },
    { text: '1111111111', reason: 'the check digit is wrong' },
    { text: '0000000000', reason: 'the check digit is wrong' },
    { text: '123456789', reason: 'it is too short' },
    { text: '12345678900', reason: 'it is too long' },
    { text: '123456789a', reason: 'it contains a letter' },
    { text: '', reason: 'it is empty' },
  ])('rejects "$text": $reason', ({ text }) => {
    expect(isValidTaxNumber(text)).toBe(false)
  })
})
