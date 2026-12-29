import { useId } from 'react'
import { useFormContext, useFormState } from 'react-hook-form'
import { useI18n } from '../i18n/useI18n.ts'
import type {
  InvoiceFormInput,
  InvoiceFormOutput,
} from '../schema/invoiceFormSchema.ts'
import { invalidInvoice, usedNumberInvoice } from './demoInvoices.ts'

interface DemoActionsProps {
  /** Replaces all values and runs the normal submit. */
  onFillAndSubmit: (values: InvoiceFormInput) => void
  onReset: () => void
}

const BUTTON_CLASS_NAME = 'button-secondary focus-ring color-transition'

/** Buttons that show the behavior of the form. They are not part of it. */
export function DemoActions({ onFillAndSubmit, onReset }: DemoActionsProps) {
  const { t } = useI18n()
  const titleId = useId()
  const descriptionId = useId()
  const { control } = useFormContext<
    InvoiceFormInput,
    unknown,
    InvoiceFormOutput
  >()
  const { isSubmitting } = useFormState({ control })
  // Not `disabled`, so that the clicked button keeps the focus. The form
  // ignores these actions while a submit is pending.
  const ariaDisabled = isSubmitting || undefined

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className="mt-6 flex flex-col gap-3 rounded-lg border border-dashed border-control px-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6"
    >
      <div className="min-w-0">
        <h2 id={titleId} className="text-sm font-semibold">
          {t('demo.title')}
        </h2>
        <p id={descriptionId} className="mt-0.5 text-sm text-ink-muted">
          {t('demo.description')}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <button
          type="button"
          aria-disabled={ariaDisabled}
          onClick={() => {
            onFillAndSubmit(invalidInvoice)
          }}
          className={BUTTON_CLASS_NAME}
        >
          {t('demo.fillInvalid')}
        </button>
        <button
          type="button"
          aria-disabled={ariaDisabled}
          onClick={() => {
            onFillAndSubmit(usedNumberInvoice)
          }}
          className={BUTTON_CLASS_NAME}
        >
          {t('demo.triggerServerError')}
        </button>
        <button
          type="button"
          aria-disabled={ariaDisabled}
          onClick={onReset}
          className={BUTTON_CLASS_NAME}
        >
          {t('demo.reset')}
        </button>
      </div>
    </div>
  )
}
