import { describe, expect, it } from 'vitest'
import type { TranslationKey } from '../i18n/tr.ts'
import { invoiceFormSchema } from '../schema/invoiceFormSchema.ts'
import { invalidInvoice, usedNumberInvoice } from './demoInvoices.ts'
import { USED_INVOICE_NUMBER } from './usedInvoiceNumber.ts'

describe('invalidInvoice', () => {
  it('fails with exactly the expected fields and keys', () => {
    const result = invoiceFormSchema.safeParse(invalidInvoice)
    const errors = (result.error?.issues ?? []).map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }))

    const expected: { path: string; message: TranslationKey }[] = [
      { path: 'customer.tckn', message: 'validation.tckn.checkDigit' },
      { path: 'invoiceNumber', message: 'validation.invoiceNumber.format' },
      { path: 'items.1.unitPrice', message: 'validation.unitPrice.invalid' },
      {
        path: 'items.2.description',
        message: 'validation.description.required',
      },
      { path: 'items.2.quantity', message: 'validation.quantity.invalid' },
      { path: 'dueDate', message: 'validation.dueDate.beforeIssueDate' },
    ]
    expect(result.success).toBe(false)
    // The order of the issues is not part of what the data must show.
    expect(errors).toHaveLength(expected.length)
    expect(errors).toEqual(expect.arrayContaining(expected))
  })
})

describe('usedNumberInvoice', () => {
  it('passes the schema', () => {
    expect(invoiceFormSchema.safeParse(usedNumberInvoice).success).toBe(true)
  })

  it('uses the invoice number that the fake API knows', () => {
    expect(usedNumberInvoice.invoiceNumber).toBe(USED_INVOICE_NUMBER)
  })
})
