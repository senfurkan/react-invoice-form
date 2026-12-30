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
  // This button needs the pending state, so it subscribes here. The form
  // component does not read form state during render.
  const { isSubmitting } = useFormState({ control })

  // Not `disabled`: a disabled button would lose the keyboard focus. The form
  // ignores a submit while another one is pending. The changed text shows the
  // pending state; a lower opacity would reduce the text contrast.
  return (
    <button
      type="submit"
      aria-disabled={isSubmitting || undefined}
      onMouseDown={keepFieldFocus}
      className="focus-ring color-transition flex min-h-11 w-full items-center justify-center rounded-md bg-accent px-4 font-semibold text-white hover:bg-accent-hover aria-disabled:cursor-wait"
    >
      {isSubmitting ? t('form.submitting') : t('form.submit')}
    </button>
  )
}
