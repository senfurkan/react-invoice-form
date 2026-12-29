import { useId } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { calculateInvoiceTotals } from '../calculation/totals.ts'
import { formatMoney } from '../i18n/formatMoney.ts'
import { useI18n } from '../i18n/useI18n.ts'
import type {
  InvoiceFormInput,
  InvoiceFormOutput,
} from '../schema/invoiceFormSchema.ts'
import { toInvoiceLine } from '../schema/toInvoiceLine.ts'
import { hasIncompleteItems } from './hasIncompleteItems.ts'

export function InvoiceSummary() {
  const { locale, t } = useI18n()
  const headingId = useId()
  const { control } = useFormContext<
    InvoiceFormInput,
    unknown,
    InvoiceFormOutput
  >()
  const items = useWatch({ control, name: 'items' })

  const lines = items.map(toInvoiceLine).filter((line) => line !== null)
  const totals = calculateInvoiceTotals(lines)

  // Not a live region on purpose: a screen reader would read the totals after
  // every keystroke.
  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="text-lg font-semibold">
        {t('summary.title')}
      </h2>
      <dl className="mt-4 space-y-2 text-ink-muted">
        <div className="flex flex-wrap justify-between gap-x-4">
          <dt>{t('summary.subtotal')}</dt>
          <dd className="ml-auto text-right text-ink tabular-nums">
            {formatMoney(locale, totals.subtotalKurus)}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-4">
          <dt>{t('summary.vat')}</dt>
          <dd className="ml-auto text-right text-ink tabular-nums">
            {formatMoney(locale, totals.totalVatKurus)}
          </dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-line pt-3 text-ink">
          <dt className="font-semibold">{t('summary.grandTotal')}</dt>
          <dd className="ml-auto text-right text-xl font-semibold tabular-nums">
            {formatMoney(locale, totals.grandTotalKurus)}
          </dd>
        </div>
      </dl>
      {hasIncompleteItems(items) && (
        <p className="mt-3 text-sm text-ink-muted">
          {t('summary.incompleteItems')}
        </p>
      )}
    </section>
  )
}
