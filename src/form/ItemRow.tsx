import { useId, useState } from 'react'
import {
  get,
  useFormContext,
  useFormState,
  type FieldPath,
} from 'react-hook-form'
import { VAT_RATES } from '../calculation/vatRate.ts'
import { FIELD_ROW_CLASS_NAME } from '../components/Field.tsx'
import { SelectField } from '../components/SelectField.tsx'
import { TextField } from '../components/TextField.tsx'
import { formatPercent } from '../i18n/formatPercent.ts'
import { useI18n } from '../i18n/useI18n.ts'
import type {
  InvoiceFormInput,
  InvoiceFormOutput,
} from '../schema/invoiceFormSchema.ts'
import { keepFieldFocus } from './keepFieldFocus.ts'
import { useErrorText } from './useErrorText.ts'

interface ItemRowProps {
  index: number
  /** Undefined when the row cannot be removed. */
  onRemove: (() => void) | undefined
}

export function ItemRow({ index, onRemove }: ItemRowProps) {
  const { locale, t } = useI18n()
  const headingId = useId()
  const removeButtonId = useId()
  const { control, register } = useFormContext<
    InvoiceFormInput,
    unknown,
    InvoiceFormOutput
  >()

  const { errors, touchedFields, submitCount } = useFormState({
    control,
    name: `items.${index}`,
  })
  const errorText = useErrorText(errors)
  const [initialSubmitCount] = useState(submitCount)
  const isSubmittedWithRow = submitCount > initialSubmitCount

  // Adding or removing a row makes React Hook Form validate all rows, so there
  // can be errors in fields that the user has not reached yet.
  function reachedErrorText(
    name: FieldPath<InvoiceFormInput>,
  ): string | undefined {
    const isTouched = get(touchedFields, name) === true
    return isTouched || isSubmittedWithRow ? errorText(name) : undefined
  }

  // Wide: description, quantity, unit price and VAT rate in one line, with
  // the description the widest. Medium: the description gets its own line.
  return (
    <div role="group" aria-labelledby={headingId} className="py-5">
      <div className="flex min-h-10 items-center justify-between gap-4">
        <h3 id={headingId} className="font-semibold">
          {t('itemsSection.item')} {index + 1}
        </h3>
        {onRemove && (
          // Named by its own text and the heading, for example "Remove Item 1".
          <button
            id={removeButtonId}
            type="button"
            aria-labelledby={`${removeButtonId} ${headingId}`}
            onMouseDown={keepFieldFocus}
            onClick={onRemove}
            className="button-secondary focus-ring color-transition"
          >
            {t('itemsSection.remove')}
          </button>
        )}
      </div>
      <div
        className={`mt-3 ${FIELD_ROW_CLASS_NAME} gap-x-3 @sm:grid-cols-3 @sm:[&>:first-child]:col-span-3 @xl:grid-cols-[minmax(12rem,2fr)_minmax(5.5rem,1fr)_minmax(8rem,1.2fr)_minmax(7rem,1fr)] @xl:[&>:first-child]:col-span-1`}
      >
        <TextField
          label={t('itemsSection.description.label')}
          error={reachedErrorText(`items.${index}.description`)}
          {...register(`items.${index}.description`)}
        />
        <TextField
          label={t('itemsSection.quantity.label')}
          error={reachedErrorText(`items.${index}.quantity`)}
          inputMode="numeric"
          autoComplete="off"
          {...register(`items.${index}.quantity`)}
        />
        <TextField
          label={t('itemsSection.unitPrice.label')}
          hint={t('itemsSection.unitPrice.hint')}
          error={reachedErrorText(`items.${index}.unitPrice`)}
          inputMode="decimal"
          autoComplete="off"
          {...register(`items.${index}.unitPrice`)}
        />
        <SelectField
          label={t('itemsSection.vatRate.label')}
          error={reachedErrorText(`items.${index}.vatRate`)}
          options={VAT_RATES.map((rate) => ({
            value: String(rate),
            label: formatPercent(locale, rate),
          }))}
          {...register(`items.${index}.vatRate`)}
        />
      </div>
    </div>
  )
}
