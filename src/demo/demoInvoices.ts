import type { InvoiceFormInput } from '../schema/invoiceFormSchema.ts'
import { USED_INVOICE_NUMBER } from './usedInvoiceNumber.ts'

// Invented data: the people, companies and numbers are not real.

/** Realistic mistakes, each of them breaking a different rule. */
export const invalidInvoice: InvoiceFormInput = {
  customer: {
    type: 'individual',
    fullName: 'Elif Örnek',
    // The valid test number 12345678950 with a wrong last check digit.
    tckn: '12345678951',
  },
  // Separators are not allowed in an invoice number.
  invoiceNumber: 'DMO-2026-0042',
  issueDate: '2026-03-15',
  // Before the issue date.
  dueDate: '2026-03-01',
  items: [
    {
      description: 'Web sitesi bakım hizmeti',
      quantity: '1',
      unitPrice: '4500',
      vatRate: '20',
    },
    {
      description: 'Alan adı yenileme',
      quantity: '2',
      // A thousands separator: 1250 or 1.25 is not clear.
      unitPrice: '1.250',
      vatRate: '20',
    },
    {
      description: '',
      quantity: '0',
      unitPrice: '350,75',
      vatRate: '10',
    },
  ],
}

/** A valid corporate invoice whose number the fake API already knows. */
export const usedNumberInvoice: InvoiceFormInput = {
  customer: {
    type: 'corporate',
    companyName: 'Örnek Bilişim Hizmetleri Ltd. Şti.',
    taxOffice: 'Kadıköy',
    taxNumber: '1234567890',
  },
  invoiceNumber: USED_INVOICE_NUMBER,
  issueDate: '2026-03-15',
  dueDate: '2026-04-14',
  items: [
    {
      description: 'Yazılım danışmanlığı (saat)',
      quantity: '12',
      unitPrice: '1750,00',
      vatRate: '20',
    },
    {
      description: 'Teknik dokümantasyon',
      quantity: '1',
      unitPrice: '3200,50',
      vatRate: '20',
    },
  ],
}
