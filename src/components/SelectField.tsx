import type { ComponentProps } from 'react'
import { Field, type FieldTexts } from './Field.tsx'

interface SelectFieldProps
  extends
    FieldTexts,
    Omit<
      ComponentProps<'select'>,
      | 'id'
      | 'className'
      | 'children'
      | 'multiple'
      | 'aria-invalid'
      | 'aria-describedby'
    > {
  options: readonly { value: string; label: string }[]
}

export function SelectField({
  label,
  hint,
  error,
  options,
  ...selectProps
}: SelectFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {({ className, ...controlProps }) => (
        <>
          {/* The native arrow is replaced, so that the select has the same
              height and padding as the inputs in every browser. */}
          <select
            {...selectProps}
            {...controlProps}
            className={`${className} appearance-none pr-10`}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m4 6 4 4 4-4" />
          </svg>
        </>
      )}
    </Field>
  )
}
