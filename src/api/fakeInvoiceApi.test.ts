import { describe, expect, it } from 'vitest'
import { USED_INVOICE_NUMBER } from '../demo/usedInvoiceNumber.ts'
import type { InvoiceFormOutput } from '../schema/invoiceFormSchema.ts'
import { createFakeInvoiceApi } from './fakeInvoiceApi.ts'

function invoiceWithNumber(invoiceNumber: string): InvoiceFormOutput {
  return {
    customer: {
      type: 'individual',
      fullName: 'Deniz Örnek',
      tckn: '12345678950',
    },
    invoiceNumber,
    issueDate: '2026-03-10',
    dueDate: '2026-04-09',
    items: [
      {
        description: 'Defter',
        quantity: 3,
        unitPriceKurus: 125050,
        vatRate: 20,
      },
    ],
  }
}

function createApi(isOnline: () => boolean = () => true) {
  return createFakeInvoiceApi({ delay: () => Promise.resolve(), isOnline })
}

const usedNumberResult = {
  ok: false,
  field: 'invoiceNumber',
  errorKey: 'server.invoiceNumber.alreadyUsed',
}

describe('createFakeInvoiceApi', () => {
  it('accepts a new invoice number', async () => {
    const api = createApi()
    await expect(
      api.submitInvoice(invoiceWithNumber('ABC2026000000001')),
    ).resolves.toStrictEqual({ ok: true })
  })

  it('rejects the invoice number that is used from the start', async () => {
    const api = createApi()
    await expect(
      api.submitInvoice(invoiceWithNumber(USED_INVOICE_NUMBER)),
    ).resolves.toStrictEqual(usedNumberResult)
  })

  it('rejects the same invoice number the second time', async () => {
    const api = createApi()
    const invoice = invoiceWithNumber('ABC2026000000002')
    await expect(api.submitInvoice(invoice)).resolves.toStrictEqual({
      ok: true,
    })
    await expect(api.submitInvoice(invoice)).resolves.toStrictEqual(
      usedNumberResult,
    )
  })

  it('rejects the promise when it is offline', async () => {
    const api = createApi(() => false)
    await expect(
      api.submitInvoice(invoiceWithNumber('ABC2026000000003')),
    ).rejects.toThrow(Error)
  })

  it('does not mark the number of a failed request as used', async () => {
    let isOnline = false
    const api = createApi(() => isOnline)
    const invoice = invoiceWithNumber('ABC2026000000004')
    await expect(api.submitInvoice(invoice)).rejects.toThrow(Error)

    isOnline = true
    await expect(api.submitInvoice(invoice)).resolves.toStrictEqual({
      ok: true,
    })
  })

  it('keeps the used numbers of each API separately', async () => {
    const invoice = invoiceWithNumber('ABC2026000000005')
    await createApi().submitInvoice(invoice)
    await expect(createApi().submitInvoice(invoice)).resolves.toStrictEqual({
      ok: true,
    })
  })
})
