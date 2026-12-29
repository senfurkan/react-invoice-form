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
    <section aria-labelledby={headingId} className="@container card p-4 sm:p-6">
      <h2 id={headingId} className="text-lg font-semibold">
        {t('itemsSection.title')}
      </h2>
      <div className="mt-1 divide-y divide-line">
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
      </div>
      <div className="border-t border-line pt-4">
        <button
          ref={addButtonRef}
          type="button"
          onMouseDown={keepFieldFocus}
          onClick={() => {
            append(emptyItem)
          }}
          className="button-secondary focus-ring color-transition w-full gap-2 @sm:w-auto"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-4 text-ink-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          >
            <path d="M8 3v10M3 8h10" />
          </svg>
          {t('itemsSection.add')}
        </button>
      </div>
    </section>
  )
}
