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
      {(controlProps) => (
        <select {...selectProps} {...controlProps}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}
