export const SUPPORTED_LOCALES = ['tr', 'en'] as const

export type Locale = (typeof SUPPORTED_LOCALES)[number]

/** The language tags for the `Intl` formatters. */
export const INTL_LOCALES: Record<Locale, string> = {
  tr: 'tr-TR',
  en: 'en-US',
}

export const DEFAULT_LOCALE: Locale = 'tr'

export function parseLocale(storedValue: string | null): Locale {
  return (
    SUPPORTED_LOCALES.find((locale) => locale === storedValue) ?? DEFAULT_LOCALE
  )
}
