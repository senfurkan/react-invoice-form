import { useFormContext, useFormState } from 'react-hook-form'
import { useI18n } from '../i18n/useI18n.ts'
import type {
  InvoiceFormInput,
  InvoiceFormOutput,
} from '../schema/invoiceFormSchema.ts'
import { keepFieldFocus } from './keepFieldFocus.ts'

export function SubmitButton() {
  const { t } = useI18n()
  const { control } = useFormContext<
    InvoiceFormInput,
    unknown,
    InvoiceFormOutput
  >()
  // Subscribed here, so that the whole form does not render again when a
  // submit starts and ends.
  const { isSubmitting } = useFormState({ control })

  // Not `disabled`: a disabled button would lose the keyboard focus. The form
  // ignores a submit while another one is pending.
  return (
    <button
      type="submit"
      aria-disabled={isSubmitting || undefined}
      onMouseDown={keepFieldFocus}
      className="w-full rounded bg-blue-700 px-4 py-2 font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 aria-disabled:cursor-wait aria-disabled:opacity-70 sm:w-auto"
    >
      {isSubmitting ? t('form.submitting') : t('form.submit')}
    </button>
  )
}
