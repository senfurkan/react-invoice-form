import type { TranslationKey } from '../i18n/tr.ts'
import type { InvoiceFormOutput } from '../schema/invoiceFormSchema.ts'

/** The fields that the server can reject. A real API can add more names. */
export type ServerErrorField = 'invoiceNumber'

/**
 * The answer to a request that reached the server. A rejection is an expected
 * answer, so it is a returned value and not an exception. The server returns a
 * translation key and never a text, so that the form can show it in any
 * language.
 */
export type SubmitInvoiceResult =
  | { ok: true }
  | { ok: false; field: ServerErrorField; errorKey: TranslationKey }

/** The only part of the API that the form knows about. */
export interface InvoiceApi {
  /**
   * Resolves with the answer of the server. Rejects when there is no answer,
   * for example when there is no connection.
   */
  submitInvoice: (invoice: InvoiceFormOutput) => Promise<SubmitInvoiceResult>
}
