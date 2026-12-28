import { useId } from 'react'
import { useFormContext, useFormState } from 'react-hook-form'
import { TextField } from '../components/TextField.tsx'
import { useI18n } from '../i18n/useI18n.ts'
import type {
  InvoiceFormInput,
  InvoiceFormOutput,
} from '../schema/invoiceFormSchema.ts'
import { useErrorText } from './useErrorText.ts'

const FIELD_NAMES = ['invoiceNumber', 'issueDate', 'dueDate'] as const

export function InvoiceSection() {
  const { t } = useI18n()
  const headingId = useId()
  const { control, register, trigger } = useFormContext<
    InvoiceFormInput,
    unknown,
    InvoiceFormOutput
  >()
  // React Hook Form only tracks the state that is read during render.
  const { errors, touchedFields, isSubmitted } = useFormState({
    control,
    name: FIELD_NAMES,
  })
  const errorText = useErrorText(errors)

  function revalidateDueDate() {
    // Do not show a due date error before the user has reached that field.
    if (touchedFields.dueDate || isSubmitted) {
      void trigger('dueDate')
    }
  }

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="text-lg font-semibold">
        {t('invoiceSection.title')}
      </h2>
      <div className="mt-4 space-y-4">
        <TextField
          label={t('invoiceSection.invoiceNumber.label')}
          hint={t('invoiceSection.invoiceNumber.hint')}
          error={errorText('invoiceNumber')}
          {...register('invoiceNumber')}
        />
        <TextField
          type="date"
          label={t('invoiceSection.issueDate.label')}
          error={errorText('issueDate')}
          {...register('issueDate', { onChange: revalidateDueDate })}
        />
        <TextField
          type="date"
          label={t('invoiceSection.dueDate.label')}
          error={errorText('dueDate')}
          {...register('dueDate')}
        />
      </div>
    </section>
  )
}
