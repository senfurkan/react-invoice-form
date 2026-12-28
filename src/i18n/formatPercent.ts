import { INTL_LOCALES, type Locale } from './locale.ts'

/** Formats a percentage such as 20, not a fraction such as 0.2. */
export function formatPercent(locale: Locale, percent: number): string {
  return new Intl.NumberFormat(INTL_LOCALES[locale], {
    style: 'unit',
    unit: 'percent',
  }).format(percent)
}
