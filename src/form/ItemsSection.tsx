import { useId, useRef } from 'react'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { useI18n } from '../i18n/useI18n.ts'
import type {
  InvoiceFormInput,
  InvoiceFormOutput,
} from '../schema/invoiceFormSchema.ts'
import { emptyItem } from './defaultValues.ts'
import { ItemRow } from './ItemRow.tsx'
import { keepFieldFocus } from './keepFieldFocus.ts'

export function ItemsSection() {
  const { t } = useI18n()
  const headingId = useId()
  const addButtonRef = useRef<HTMLButtonElement>(null)
  const { control } = useFormContext<
    InvoiceFormInput,
    unknown,
    InvoiceFormOutput
  >()
  const { fields, append, remove } = useFieldArray({ control, name: 'items' })

  function removeRow(index: number) {
    // The clicked button is about to disappear, and the focus with it. Moving
    // the focus first also lets a field in the row handle its blur event while
    // its index is still correct.
    addButtonRef.current?.focus()
    remove(index)
  }

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="text-lg font-semibold">
        {t('itemsSection.title')}
      </h2>
      <div className="mt-4 space-y-4">
        {fields.map((field, index) => (
          <ItemRow
            key={field.id}
            index={index}
            onRemove={
              fields.length > 1
                ? () => {
                    removeRow(index)
                  }
                : undefined
            }
          />
        ))}
        <button
          ref={addButtonRef}
          type="button"
          onMouseDown={keepFieldFocus}
          onClick={() => {
            append(emptyItem)
          }}
          className="w-full rounded border border-blue-700 px-4 py-2 font-medium text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto"
        >
          {t('itemsSection.add')}
        </button>
      </div>
    </section>
  )
}
