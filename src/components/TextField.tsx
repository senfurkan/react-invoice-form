import type { ComponentProps } from 'react'
import { Field, type FieldTexts } from './Field.tsx'

interface TextFieldProps
  extends
    FieldTexts,
    Omit<
      ComponentProps<'input'>,
      'id' | 'type' | 'className' | 'aria-invalid' | 'aria-describedby'
    > {
  type?: 'text' | 'date'
}

export function TextField({
  type = 'text',
  label,
  hint,
  error,
  ...inputProps
}: TextFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(controlProps) => (
        <input {...inputProps} {...controlProps} type={type} />
      )}
    </Field>
  )
}
