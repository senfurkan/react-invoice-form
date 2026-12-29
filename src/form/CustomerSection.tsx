import { useId } from 'react'
import { useFormContext, useFormState, useWatch } from 'react-hook-form'
import { FIELD_ROW_CLASS_NAME } from '../components/Field.tsx'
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
    <section aria-labelledby={headingId} className="@container card p-4 sm:p-6">
      <h2 id={headingId} className="text-lg font-semibold">
        {t('customerSection.title')}
      </h2>
      <div className="mt-5 space-y-5">
        <fieldset>
          <legend className="text-sm font-medium">
            {t('customerSection.type.label')}
          </legend>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {CUSTOMER_TYPES.map(({ value, labelKey }) => (
              // The selected option is marked by its border, background and
              // weight, and not by color alone.
              <label
                key={value}
                className="color-transition flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md border border-control px-3.5 has-checked:border-accent has-checked:bg-accent-subtle has-checked:font-semibold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
              >
                <input
                  type="radio"
                  value={value}
                  className="size-4 accent-accent focus-visible:outline-none"
                  {...register('customer.type')}
                />
                {t(labelKey)}
              </label>
            ))}
          </div>
        </fieldset>
        {customerType === 'individual' ? (
          <div className={`${FIELD_ROW_CLASS_NAME} @lg:grid-cols-2`}>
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
          </div>
        ) : (
          <>
            <TextField
              key="companyName"
              label={t('customerSection.companyName.label')}
              error={errorText('customer.companyName')}
              {...register('customer.companyName')}
            />
            <div className={`${FIELD_ROW_CLASS_NAME} @lg:grid-cols-2`}>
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
            </div>
          </>
        )}
      </div>
    </section>
  )
}
