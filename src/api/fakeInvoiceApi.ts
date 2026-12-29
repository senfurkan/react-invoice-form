import { USED_INVOICE_NUMBER } from '../demo/usedInvoiceNumber.ts'
import type { InvoiceApi } from './invoiceApi.ts'

export interface FakeInvoiceApiOptions {
  /** Simulates the time that a request takes. */
  delay: () => Promise<void>
  /** Read after the delay, as a real request fails when it cannot finish. */
  isOnline: () => boolean
}

/** An API that keeps the used invoice numbers in memory, until the page reloads. */
export function createFakeInvoiceApi({
  delay,
  isOnline,
}: FakeInvoiceApiOptions): InvoiceApi {
  const usedInvoiceNumbers = new Set([USED_INVOICE_NUMBER])

  return {
    submitInvoice: async (invoice) => {
      await delay()
      if (!isOnline()) {
        throw new Error('The invoice API cannot be reached: no connection.')
      }
      // Checked and stored in one step after the delay, so that two requests
      // with the same number cannot both succeed.
      if (usedInvoiceNumbers.has(invoice.invoiceNumber)) {
        return {
          ok: false,
          field: 'invoiceNumber',
          errorKey: 'server.invoiceNumber.alreadyUsed',
        }
      }
      usedInvoiceNumbers.add(invoice.invoiceNumber)
      return { ok: true }
    },
  }
}
