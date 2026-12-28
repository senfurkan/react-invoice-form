import { useId } from 'react'
import { useFormContext, type FieldError } from 'react-hook-form'
import { TextField } from '../components/TextField.tsx'
import { useI18n } from '../i18n/useI18n.ts'
import type {
  InvoiceFormInput,
  InvoiceFormOutput,
} from '../schema/invoiceFormSchema.ts'
import { errorTranslationKey } from './errorTranslationKey.ts'

export function InvoiceSection() {
  const { t } = useI18n()
  const headingId = useId()
  const { register, trigger, formState } = useFormContext<
    InvoiceFormInput,
    unknown,
    InvoiceFormOutput
  >()
  // React Hook Form only tracks the state that is read during render.
  const { errors, touchedFields, isSubmitted } = formState

  function errorText(error: FieldError | undefined): string | undefined {
    const key = errorTranslationKey(error)
    return key && t(key)
  }

  function revalidateDueDate() {
    // Do not show a due date error before the user has reached that field.
    if (touchedFields.dueDate || isSubmitted) {
      void trigger('dueDate')
    }
  }

  // On submit, React Hook Form focuses the first invalid field in the order of
  // the `register` calls, so keep them in the same order as on the screen.
  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="text-lg font-semibold">
        {t('invoiceSection.title')}
      </h2>
      <div className="mt-4 space-y-4">
        <TextField
          label={t('invoiceSection.invoiceNumber.label')}
          hint={t('invoiceSection.invoiceNumber.hint')}
          error={errorText(errors.invoiceNumber)}
          {...register('invoiceNumber')}
        />
        <TextField
          type="date"
          label={t('invoiceSection.issueDate.label')}
          error={errorText(errors.issueDate)}
          {...register('issueDate', { onChange: revalidateDueDate })}
        />
        <TextField
          type="date"
          label={t('invoiceSection.dueDate.label')}
          error={errorText(errors.dueDate)}
          {...register('dueDate')}
        />
      </div>
    </section>
  )
}
