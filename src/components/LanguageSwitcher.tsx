import { SUPPORTED_LOCALES, type Locale } from '../i18n/locale.ts'
import { useI18n } from '../i18n/useI18n.ts'

// Language names are not translated: each one is shown in its own language.
const LANGUAGES: Record<Locale, { code: string; name: string }> = {
  tr: { code: 'TR', name: 'Türkçe' },
  en: { code: 'EN', name: 'English' },
}

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n()

  return (
    <div
      role="group"
      aria-label={t('languageSwitcher.label')}
      className="flex gap-1"
    >
      {SUPPORTED_LOCALES.map((option) => {
        const { code, name } = LANGUAGES[option]
        return (
          <button
            key={option}
            type="button"
            lang={option}
            aria-label={`${code} – ${name}`}
            aria-pressed={option === locale}
            onClick={() => {
              setLocale(option)
            }}
            className="rounded px-3 py-1 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 aria-pressed:font-bold aria-pressed:underline"
          >
            {code}
          </button>
        )
      })}
    </div>
  )
}
