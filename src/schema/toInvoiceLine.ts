import type { InvoiceLine } from '../calculation/totals.ts'
import {
  invoiceLineSchema,
  type InvoiceFormInput,
} from './invoiceFormSchema.ts'

/**
 * Converts the raw text of one form item, or returns null when its quantity,
 * unit price or VAT rate is not valid. The description is ignored.
 */
export function toInvoiceLine(
  item: InvoiceFormInput['items'][number],
): InvoiceLine | null {
  return invoiceLineSchema.safeParse(item).data ?? null
}
