import { zodResolver } from '@hookform/resolvers/zod'
import { FormProvider, useForm } from 'react-hook-form'
import { useI18n } from '../i18n/useI18n.ts'
import {
  invoiceFormSchema,
  type InvoiceFormInput,
  type InvoiceFormOutput,
} from '../schema/invoiceFormSchema.ts'
import { defaultValues } from './defaultValues.ts'
import { InvoiceSection } from './InvoiceSection.tsx'

export function InvoiceForm() {
  const { t } = useI18n()
  const form = useForm<InvoiceFormInput, unknown, InvoiceFormOutput>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues,
    mode: 'onTouched',
  })

  // Not reachable yet: the customer and items fields are not on the page, so
  // the schema rejects every submit.
  const submit = form.handleSubmit(() => undefined)

  return (
    <FormProvider {...form}>
      <form
        noValidate
        onSubmit={(event) => {
          void submit(event)
        }}
        className="mt-8 space-y-8"
      >
        <InvoiceSection />
        <button
          type="submit"
          className="w-full rounded bg-blue-700 px-4 py-2 font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto"
        >
          {t('form.submit')}
        </button>
      </form>
    </FormProvider>
  )
}
