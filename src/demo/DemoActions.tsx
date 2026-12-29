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

const BUTTON_CLASS_NAME =
  'rounded border border-gray-500 bg-white px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 aria-disabled:cursor-wait aria-disabled:opacity-70'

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
      className="mt-6 rounded border border-dashed border-gray-500 bg-gray-50 p-4"
    >
      <h2 id={titleId} className="font-semibold">
        {t('demo.title')}
      </h2>
      <p id={descriptionId} className="mt-1 text-sm text-gray-700">
        {t('demo.description')}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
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
