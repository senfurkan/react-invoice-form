import { zodResolver } from '@hookform/resolvers/zod'
import type { SubmitEvent } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { useI18n } from '../i18n/useI18n.ts'
import {
  invoiceFormSchema,
  type InvoiceFormInput,
  type InvoiceFormOutput,
} from '../schema/invoiceFormSchema.ts'
import { CustomerSection } from './CustomerSection.tsx'
import { defaultValues } from './defaultValues.ts'
import { focusFirstInvalidField } from './focusFirstInvalidField.ts'
import { InvoiceSection } from './InvoiceSection.tsx'

export function InvoiceForm() {
  const { t } = useI18n()
  const form = useForm<InvoiceFormInput, unknown, InvoiceFormOutput>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues,
    mode: 'onTouched',
    // `focusFirstInvalidField` does this in the order of the page instead.
    shouldFocusError: false,
  })

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    const formElement = event.currentTarget
    const submit = form.handleSubmit(
      // Not reachable yet: the items fields are not on the page, so the schema
      // rejects every submit.
      () => undefined,
      (errors) => {
        focusFirstInvalidField(formElement, errors)
      },
    )
    void submit(event)
  }

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={handleSubmit} className="mt-8 space-y-8">
        <CustomerSection />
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
