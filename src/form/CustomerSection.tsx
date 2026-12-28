import { useId } from 'react'
import { useFormContext, useFormState, useWatch } from 'react-hook-form'
import { TextField } from '../components/TextField.tsx'
import type { TranslationKey } from '../i18n/tr.ts'
import { useI18n } from '../i18n/useI18n.ts'
import type {
  InvoiceFormInput,
  InvoiceFormOutput,
} from '../schema/invoiceFormSchema.ts'
import { useErrorText } from './useErrorText.ts'

type CustomerType = InvoiceFormInput['customer']['type']

const CUSTOMER_TYPES: { value: CustomerType; labelKey: TranslationKey }[] = [
  { value: 'individual', labelKey: 'customerSection.type.individual' },
  { value: 'corporate', labelKey: 'customerSection.type.corporate' },
]

export function CustomerSection() {
  const { t } = useI18n()
  const headingId = useId()
  const { control, register } = useFormContext<
    InvoiceFormInput,
    unknown,
    InvoiceFormOutput
  >()
  const { errors } = useFormState({ control, name: 'customer' })
  const errorText = useErrorText(errors)
  const customerType = useWatch({ control, name: 'customer.type' })

  // The keys stop React from reusing the input of one field for another when
  // the customer type changes.
  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="text-lg font-semibold">
        {t('customerSection.title')}
      </h2>
      <div className="mt-4 space-y-4">
        <fieldset>
          <legend className="font-medium">
            {t('customerSection.type.label')}
          </legend>
          <div className="mt-1 flex flex-wrap gap-x-6 gap-y-2">
            {CUSTOMER_TYPES.map(({ value, labelKey }) => (
              <label
                key={value}
                className="flex items-center gap-2 py-1 has-checked:font-bold"
              >
                <input
                  type="radio"
                  value={value}
                  className="size-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  {...register('customer.type')}
                />
                {t(labelKey)}
              </label>
            ))}
          </div>
        </fieldset>
        {customerType === 'individual' ? (
          <>
            <TextField
              key="fullName"
              label={t('customerSection.fullName.label')}
              error={errorText('customer.fullName')}
              {...register('customer.fullName')}
            />
            <TextField
              key="tckn"
              label={t('customerSection.tckn.label')}
              hint={t('customerSection.tckn.hint')}
              error={errorText('customer.tckn')}
              inputMode="numeric"
              autoComplete="off"
              {...register('customer.tckn')}
            />
          </>
        ) : (
          <>
            <TextField
              key="companyName"
              label={t('customerSection.companyName.label')}
              error={errorText('customer.companyName')}
              {...register('customer.companyName')}
            />
            <TextField
              key="taxOffice"
              label={t('customerSection.taxOffice.label')}
              error={errorText('customer.taxOffice')}
              {...register('customer.taxOffice')}
            />
            <TextField
              key="taxNumber"
              label={t('customerSection.taxNumber.label')}
              hint={t('customerSection.taxNumber.hint')}
              error={errorText('customer.taxNumber')}
              inputMode="numeric"
              autoComplete="off"
              {...register('customer.taxNumber')}
            />
          </>
        )}
      </div>
    </section>
  )
}
