import { INTL_LOCALES, type Locale } from './locale.ts'

export function formatMoney(locale: Locale, amountKurus: number): string {
  return new Intl.NumberFormat(INTL_LOCALES[locale], {
    style: 'currency',
    currency: 'TRY',
    currencyDisplay: 'narrowSymbol',
  }).format(amountKurus / 100)
}
