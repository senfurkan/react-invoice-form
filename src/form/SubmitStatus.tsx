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
  const ref = useRef<HTMLDivElement>(null)

  // On a phone the message appears below the submit button, which can be at
  // the bottom edge of the screen. The focus stays on the button.
  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'nearest' })
  }, [])

  return (
    <div
      ref={ref}
      role="alert"
      className="flex scroll-my-4 gap-3 rounded-md border border-danger bg-danger-subtle p-4"
    >
      <FailureIcon />
      <p className="text-ink">{t('form.submitFailed')}</p>
    </div>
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
  // focus. The focus also scrolls it into view.
  useEffect(() => {
    ref.current?.focus()
  }, [])

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="region"
      aria-labelledby={headingId}
      className="focus-ring flex scroll-my-4 gap-3 rounded-md border border-success bg-success-subtle p-4"
    >
      <SuccessIcon />
      <div className="min-w-0 flex-1">
        <h2 id={headingId} className="font-semibold text-success-ink">
          {t('form.success.title')}
        </h2>
        {/* Each value below its label: the card is too narrow for both in
            one line. */}
        <dl className="mt-2 space-y-2 text-sm">
          <div>
            <dt className="text-ink-muted">
              {t('form.success.invoiceNumber')}
            </dt>
            <dd className="font-medium break-all tabular-nums">
              {invoiceNumber}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">{t('form.success.grandTotal')}</dt>
            <dd className="font-semibold tabular-nums">
              {formatMoney(locale, grandTotalKurus)}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}

function FailureIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="mt-0.5 size-5 shrink-0 text-danger"
      fill="currentColor"
    >
      <path d="M10 1.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Zm-.9 4.25h1.8v5.5H9.1v-5.5ZM10 15a1.15 1.15 0 1 1 0-2.3A1.15 1.15 0 0 1 10 15Z" />
    </svg>
  )
}

function SuccessIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="mt-0.5 size-5 shrink-0 text-success"
      fill="currentColor"
    >
      <path d="M10 1.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Zm4.03 6.28-4.75 5a.9.9 0 0 1-1.3.01l-2.25-2.3 1.29-1.26 1.6 1.64 4.1-4.32 1.31 1.23Z" />
    </svg>
  )
}
