import { get, type FieldErrors, type FieldPath } from 'react-hook-form'
import { useI18n } from '../i18n/useI18n.ts'
import type { InvoiceFormInput } from '../schema/invoiceFormSchema.ts'
import { errorTranslationKey } from './errorTranslationKey.ts'

/** Returns a function that reads the translated error of a field by its name. */
export function useErrorText(errors: FieldErrors<InvoiceFormInput>) {
  const { t } = useI18n()

  // `errors.customer` is a union, so the fields of one type cannot be read from
  // it directly. `get` reads the error by field name instead.
  return (name: FieldPath<InvoiceFormInput>): string | undefined => {
    const key = errorTranslationKey(get(errors, name))
    return key && t(key)
  }
}
