// Source dictionary: the translation key type is derived from this object.
export const tr = {
  'app.title': 'Fatura oluştur',
  'app.description':
    'Fatura bilgilerini tek bir ekranda girin ve kontrol edin.',
  'languageSwitcher.label': 'Dil seçimi',
}

export type TranslationKey = keyof typeof tr
export type Dictionary = Record<TranslationKey, string>
