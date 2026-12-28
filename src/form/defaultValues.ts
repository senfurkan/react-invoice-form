import type { InvoiceFormInput } from '../schema/invoiceFormSchema.ts'

export const defaultValues: InvoiceFormInput = {
  customer: { type: 'individual', fullName: '', tckn: '' },
  invoiceNumber: '',
  issueDate: '',
  dueDate: '',
  items: [{ description: '', quantity: '1', unitPrice: '', vatRate: '20' }],
}
