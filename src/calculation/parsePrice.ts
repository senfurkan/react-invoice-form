// Thousands separators are rejected on purpose: "1.250" would otherwise be read
// as 1.25, while a Turkish user probably means 1250.
const PRICE_PATTERN = /^\d+(?:[.,]\d{1,2})?$/

export function parsePriceToKurus(text: string): number | null {
  const trimmedText = text.trim()
  if (!PRICE_PATTERN.test(trimmedText)) {
    return null
  }

  // Joining the digits avoids float errors such as 19.99 * 100.
  const [lira = '', fraction = ''] = trimmedText.split(/[.,]/)
  const priceKurus = Number(lira + fraction.padEnd(2, '0'))
  return Number.isSafeInteger(priceKurus) ? priceKurus : null
}
