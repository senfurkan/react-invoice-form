import { useEffect, useId, useRef } from 'react'
import { formatMoney } from '../i18n/formatMoney.ts'
import { useI18n } from '../i18n/useI18n.ts'

// Data and not texts, so that the messages follow the selected language.
export type SubmitStatus =
  | { kind: 'idle' }
  | { kind: 'failed' }
  | { kind: 'succeeded'; invoiceNumber: string; grandTotalKurus: number }

export function SubmitFailure() {
  const { t } = useI18n()

  return (
    <p
      role="alert"
      className="rounded border-2 border-red-700 p-3 text-red-700"
    >
      {t('form.submitFailed')}
    </p>
  )
}

interface SubmitSuccessProps {
  invoiceNumber: string
  grandTotalKurus: number
}

export function SubmitSuccess({
  invoiceNumber,
  grandTotalKurus,
}: SubmitSuccessProps) {
  const { locale, t } = useI18n()
  const headingId = useId()
  const ref = useRef<HTMLDivElement>(null)

  // The form has just been reset, so the focus moves to the result. It is not
  // a live region as well: the screen reader reads it once, when it gets the
  // focus.
  useEffect(() => {
    ref.current?.focus()
  }, [])

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="region"
      aria-labelledby={headingId}
      className="rounded border-2 border-green-700 p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      <h2 id={headingId} className="font-semibold text-green-800">
        {t('form.success.title')}
      </h2>
      <dl className="mt-2 space-y-1">
        <div className="flex flex-wrap justify-between gap-x-4">
          <dt>{t('form.success.invoiceNumber')}</dt>
          <dd className="break-all">{invoiceNumber}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-4">
          <dt>{t('form.success.grandTotal')}</dt>
          <dd className="font-bold">{formatMoney(locale, grandTotalKurus)}</dd>
        </div>
      </dl>
    </div>
  )
}
