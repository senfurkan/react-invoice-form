import type { InvoiceFormInput } from '../schema/invoiceFormSchema.ts'
import { toInvoiceLine } from '../schema/toInvoiceLine.ts'
import { emptyItem } from './defaultValues.ts'

type FormItem = InvoiceFormInput['items'][number]

function isUntouched(item: FormItem): boolean {
  return (
    item.description === emptyItem.description &&
    item.quantity === emptyItem.quantity &&
    item.unitPrice === emptyItem.unitPrice &&
    item.vatRate === emptyItem.vatRate
  )
}

/**
 * Whether an item is left out of the total although the user has changed it.
 * An item that is still the default empty item does not count: a fresh or
 * reset form always contains one.
 */
export function hasIncompleteItems(items: readonly FormItem[]): boolean {
  return items.some(
    (item) => !isUntouched(item) && toInvoiceLine(item) === null,
  )
}
