import { LanguageSwitcher } from './components/LanguageSwitcher.tsx'
import { InvoiceForm } from './form/InvoiceForm.tsx'
import { useI18n } from './i18n/useI18n.ts'

export function App() {
  const { t } = useI18n()

  return (
    <main className="mx-auto max-w-3xl p-6">
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-2xl font-semibold">{t('app.title')}</h1>
        <LanguageSwitcher />
      </div>
      <p className="mt-2">{t('app.description')}</p>
      <InvoiceForm />
    </main>
  )
}
