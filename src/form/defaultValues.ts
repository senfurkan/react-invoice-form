import type { InvoiceFormInput } from '../schema/invoiceFormSchema.ts'

export const emptyItem: InvoiceFormInput['items'][number] = {
  description: '',
  quantity: '1',
  unitPrice: '',
  vatRate: '20',
}

export const defaultValues: InvoiceFormInput = {
  customer: { type: 'individual', fullName: '', tckn: '' },
  invoiceNumber: '',
  issueDate: '',
  dueDate: '',
  items: [emptyItem],
}
