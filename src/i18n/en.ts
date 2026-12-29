import type { Dictionary } from './tr.ts'

// The annotation makes TypeScript reject both missing and extra keys.
export const en: Dictionary = {
  'app.title': 'Create invoice',
  'app.description': 'Enter and check your invoice details on a single screen.',
  'languageSwitcher.label': 'Language selection',
  'form.submit': 'Create invoice',
  'form.submitting': 'Sending…',
  'form.submitFailed':
    'The invoice could not be sent. Check your connection and try again.',
  'form.success.title': 'Invoice created',
  'form.success.invoiceNumber': 'Invoice number',
  'form.success.grandTotal': 'Grand total',
  'demo.title': 'Demo tools',
  'demo.description':
    'These buttons fill the form with sample data so you can see how validation and server errors appear.',
  'demo.fillInvalid': 'Fill with invalid data',
  'demo.triggerServerError': 'Trigger a server error',
  'demo.reset': 'Reset',
  'customerSection.title': 'Customer details',
  'customerSection.type.label': 'Customer type',
  'customerSection.type.individual': 'Individual',
  'customerSection.type.corporate': 'Corporate',
  'customerSection.fullName.label': 'Full name',
  'customerSection.tckn.label': 'Turkish ID number (TCKN)',
  'customerSection.tckn.hint': 'For testing: 12345678950',
  'customerSection.companyName.label': 'Company name',
  'customerSection.taxOffice.label': 'Tax office',
  'customerSection.taxNumber.label': 'Tax number',
  'customerSection.taxNumber.hint': 'For testing: 1234567890',
  'invoiceSection.title': 'Invoice details',
  'invoiceSection.invoiceNumber.label': 'Invoice number',
  'invoiceSection.invoiceNumber.hint': 'Example: ABC2026000000001',
  'invoiceSection.issueDate.label': 'Issue date',
  'invoiceSection.dueDate.label': 'Due date',
  'itemsSection.title': 'Invoice items',
  'itemsSection.item': 'Item',
  'itemsSection.add': 'Add item',
  'itemsSection.remove': 'Remove',
  'itemsSection.description.label': 'Description',
  'itemsSection.quantity.label': 'Quantity',
  'itemsSection.unitPrice.label': 'Unit price',
  'itemsSection.unitPrice.hint': 'Example: 1250.50',
  'itemsSection.vatRate.label': 'VAT rate',
  'summary.title': 'Invoice summary',
  'summary.subtotal': 'Subtotal',
  'summary.vat': 'VAT',
  'summary.grandTotal': 'Grand total',
  'summary.incompleteItems':
    'Incomplete or invalid items are not included in the total.',
  'validation.unknown': 'Check this field.',
  'validation.customerType.required': 'Select a customer type.',
  'validation.customerType.invalid':
    'Select either individual or corporate as the customer type.',
  'validation.fullName.required': 'Enter the full name.',
  'validation.fullName.tooLong':
    'Shorten the full name to 100 characters or fewer.',
  'validation.tckn.required': 'Enter the Turkish ID number (TCKN).',
  'validation.tckn.format': 'Enter the Turkish ID number (TCKN) as 11 digits.',
  'validation.tckn.checkDigit':
    'This Turkish ID number (TCKN) is not valid. Check the digits.',
  'validation.companyName.required': 'Enter the company name.',
  'validation.companyName.tooLong':
    'Shorten the company name to 100 characters or fewer.',
  'validation.taxOffice.required': 'Enter the tax office.',
  'validation.taxOffice.tooLong':
    'Shorten the tax office to 100 characters or fewer.',
  'validation.taxNumber.required': 'Enter the tax number.',
  'validation.taxNumber.format': 'Enter the tax number as 10 digits.',
  'validation.taxNumber.checkDigit':
    'This tax number is not valid. Check the digits.',
  'validation.invoiceNumber.required': 'Enter the invoice number.',
  'validation.invoiceNumber.format':
    'Enter 3 uppercase letters (A-Z) or digits, then 13 digits. Example: ABC2026000000001',
  'validation.issueDate.required': 'Enter the issue date.',
  'validation.issueDate.invalid': 'Enter a valid issue date.',
  'validation.dueDate.required': 'Enter the due date.',
  'validation.dueDate.invalid': 'Enter a valid due date.',
  'validation.dueDate.beforeIssueDate':
    'Choose a due date on or after the issue date.',
  'validation.items.required': 'Add at least one item.',
  'validation.description.required': 'Enter a description.',
  'validation.description.tooLong':
    'Shorten the description to 200 characters or fewer.',
  'validation.quantity.required': 'Enter a quantity.',
  'validation.quantity.invalid': 'Enter a whole number from 1 to 9999.',
  'validation.unitPrice.required': 'Enter a unit price.',
  'validation.unitPrice.invalid':
    'Enter the price without thousands separators. Example: 1250.50',
  'validation.unitPrice.outOfRange':
    'The price must be between 0.01 TL and 1 million TL.',
  'validation.vatRate.required': 'Select a VAT rate.',
  'validation.vatRate.invalid': 'Select one of the listed VAT rates.',
  'server.invoiceNumber.alreadyUsed':
    'This invoice number is already used. Enter a different one.',
}
