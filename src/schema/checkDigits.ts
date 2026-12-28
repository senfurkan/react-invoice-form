const TCKN_PATTERN = /^[1-9]\d{10}$/
const TAX_NUMBER_PATTERN = /^\d{10}$/

export function isValidTckn(text: string): boolean {
  if (!TCKN_PATTERN.test(text)) {
    return false
  }

  const digits = Array.from(text, Number)
  let oddPositionSum = 0
  let evenPositionSum = 0
  for (const [index, digit] of digits.slice(0, 9).entries()) {
    // Index 0 is the first digit, so even indexes are odd positions.
    if (index % 2 === 0) {
      oddPositionSum += digit
    } else {
      evenPositionSum += digit
    }
  }

  // The subtraction can be negative, and `%` keeps the sign in JavaScript.
  const remainder = (oddPositionSum * 7 - evenPositionSum) % 10
  const tenthDigit = (remainder + 10) % 10
  const eleventhDigit = (oddPositionSum + evenPositionSum + tenthDigit) % 10
  return digits[9] === tenthDigit && digits[10] === eleventhDigit
}

export function isValidTaxNumber(text: string): boolean {
  if (!TAX_NUMBER_PATTERN.test(text)) {
    return false
  }

  const digits = Array.from(text, Number)
  let sum = 0
  for (const [index, digit] of digits.slice(0, 9).entries()) {
    const shifted = (digit + 9 - index) % 10
    if (shifted !== 0) {
      // A remainder of 0 counts as 9.
      sum += (shifted * 2 ** (9 - index)) % 9 || 9
    }
  }
  return digits[9] === (10 - (sum % 10)) % 10
}
