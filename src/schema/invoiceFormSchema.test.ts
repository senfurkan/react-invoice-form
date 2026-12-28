import { describe, expect, it } from 'vitest'
import { calculateInvoiceTotals } from '../calculation/totals.ts'
import { en } from '../i18n/en.ts'
import { tr, type TranslationKey } from '../i18n/tr.ts'
import {
  invoiceFormSchema,
  type InvoiceFormInput,
} from './invoiceFormSchema.ts'

const individualCustomer = {
  type: 'individual',
  fullName: 'Deniz Örnek',
  tckn: '12345678950',
}

const corporateCustomer = {
  type: 'corporate',
  companyName: 'Örnek Kırtasiye Ltd. Şti.',
  taxOffice: 'Örnekköy',
  taxNumber: '1234567890',
}

const item = {
  description: 'Defter',
  quantity: '3',
  unitPrice: '1250,50',
  vatRate: '20',
}

const invoice = {
  customer: individualCustomer,
  invoiceNumber: 'ABC2026000000001',
  issueDate: '2026-03-10',
  dueDate: '2026-04-09',
  items: [item],
}

interface FieldError {
  path: string
  message: string
}

function errorsOf(input: unknown): FieldError[] {
  const result = invoiceFormSchema.safeParse(input)
  return (result.error?.issues ?? []).map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }))
}

function error(path: string, message: TranslationKey): FieldError {
  return { path, message }
}

describe('valid invoices', () => {
  it('returns the exact output for an individual customer', () => {
    const input: InvoiceFormInput = {
      customer: {
        type: 'individual',
        fullName: '  Deniz Örnek ',
        tckn: ' 12345678950 ',
      },
      invoiceNumber: ' ABC2026000000001 ',
      issueDate: '2026-03-10',
      dueDate: '2026-04-09',
      items: [
        {
          description: ' Defter ',
          quantity: ' 3 ',
          unitPrice: ' 1250,50 ',
          vatRate: '20',
        },
      ],
    }
    expect(invoiceFormSchema.parse(input)).toStrictEqual({
      customer: {
        type: 'individual',
        fullName: 'Deniz Örnek',
        tckn: '12345678950',
      },
      invoiceNumber: 'ABC2026000000001',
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
    })
  })

  it('returns the exact output for a corporate customer', () => {
    const input: InvoiceFormInput = {
      customer: {
        type: 'corporate',
        companyName: ' Örnek Kırtasiye Ltd. Şti. ',
        taxOffice: ' Örnekköy ',
        taxNumber: ' 1234567890 ',
      },
      invoiceNumber: 'A1B2026000000002',
      issueDate: '2026-03-10',
      dueDate: '2026-03-10',
      items: [
        {
          description: 'Kalem',
          quantity: '10',
          unitPrice: '19.99',
          vatRate: '10',
        },
        {
          description: 'Kitap',
          quantity: '1',
          unitPrice: '85',
          vatRate: '1',
        },
      ],
    }
    expect(invoiceFormSchema.parse(input)).toStrictEqual({
      customer: {
        type: 'corporate',
        companyName: 'Örnek Kırtasiye Ltd. Şti.',
        taxOffice: 'Örnekköy',
        taxNumber: '1234567890',
      },
      invoiceNumber: 'A1B2026000000002',
      issueDate: '2026-03-10',
      dueDate: '2026-03-10',
      items: [
        {
          description: 'Kalem',
          quantity: 10,
          unitPriceKurus: 1999,
          vatRate: 10,
        },
        {
          description: 'Kitap',
          quantity: 1,
          unitPriceKurus: 8500,
          vatRate: 1,
        },
      ],
    })
  })

  it('returns items that can be passed to calculateInvoiceTotals', () => {
    const { items } = invoiceFormSchema.parse(invoice)
    expect(calculateInvoiceTotals(items)).toEqual({
      subtotalKurus: 375150,
      totalVatKurus: 75030,
      grandTotalKurus: 450180,
    })
  })
})

describe('customer type', () => {
  it.each<{ type: string | undefined; message: TranslationKey }>([
    { type: undefined, message: 'validation.customerType.required' },
    { type: '', message: 'validation.customerType.required' },
    { type: 'foundation', message: 'validation.customerType.invalid' },
  ])('rejects $type with $message', ({ type, message }) => {
    expect(
      errorsOf({ ...invoice, customer: { ...individualCustomer, type } }),
    ).toEqual([error('customer.type', message)])
  })

  it('requires only the individual fields of an individual', () => {
    expect(errorsOf({ ...invoice, customer: { type: 'individual' } })).toEqual([
      error('customer.fullName', 'validation.fullName.required'),
      error('customer.tckn', 'validation.tckn.required'),
    ])
  })

  it('requires only the corporate fields of a company', () => {
    expect(errorsOf({ ...invoice, customer: { type: 'corporate' } })).toEqual([
      error('customer.companyName', 'validation.companyName.required'),
      error('customer.taxOffice', 'validation.taxOffice.required'),
      error('customer.taxNumber', 'validation.taxNumber.required'),
    ])
  })

  it('drops invalid values left over from a corporate customer', () => {
    const customer = {
      ...individualCustomer,
      companyName: '',
      taxOffice: 'Örnekköy',
      taxNumber: '123',
    }
    expect(
      invoiceFormSchema.parse({ ...invoice, customer }).customer,
    ).toStrictEqual(individualCustomer)
  })

  it('drops invalid values left over from an individual customer', () => {
    const customer = { ...corporateCustomer, fullName: '', tckn: '123' }
    expect(
      invoiceFormSchema.parse({ ...invoice, customer }).customer,
    ).toStrictEqual(corporateCustomer)
  })
})

interface FieldCases {
  path: string
  /** Builds an invoice in which only this field has the given value. */
  build: (value: string) => unknown
  valid: string[]
  invalid: [value: string, message: TranslationKey][]
}

const fields: FieldCases[] = [
  {
    path: 'customer.fullName',
    build: (fullName) => ({
      ...invoice,
      customer: { ...individualCustomer, fullName },
    }),
    valid: ['D', 'x'.repeat(100), ` ${'x'.repeat(100)} `],
    invalid: [
      ['', 'validation.fullName.required'],
      ['   ', 'validation.fullName.required'],
      ['x'.repeat(101), 'validation.fullName.tooLong'],
    ],
  },
  {
    path: 'customer.tckn',
    build: (tckn) => ({
      ...invoice,
      customer: { ...individualCustomer, tckn },
    }),
    valid: ['12345678950', '10000000146', '19090909018'],
    invalid: [
      ['', 'validation.tckn.required'],
      ['   ', 'validation.tckn.required'],
      ['1234567895', 'validation.tckn.format'],
      ['123456789500', 'validation.tckn.format'],
      ['1234567895a', 'validation.tckn.format'],
      ['10000000147', 'validation.tckn.checkDigit'],
      ['10000000156', 'validation.tckn.checkDigit'],
      ['11111111111', 'validation.tckn.checkDigit'],
      ['01234567890', 'validation.tckn.checkDigit'],
    ],
  },
  {
    path: 'customer.companyName',
    build: (companyName) => ({
      ...invoice,
      customer: { ...corporateCustomer, companyName },
    }),
    valid: ['x', 'x'.repeat(100), ` ${'x'.repeat(100)} `],
    invalid: [
      ['', 'validation.companyName.required'],
      ['   ', 'validation.companyName.required'],
      ['x'.repeat(101), 'validation.companyName.tooLong'],
    ],
  },
  {
    path: 'customer.taxOffice',
    build: (taxOffice) => ({
      ...invoice,
      customer: { ...corporateCustomer, taxOffice },
    }),
    valid: ['x', 'x'.repeat(100), ` ${'x'.repeat(100)} `],
    invalid: [
      ['', 'validation.taxOffice.required'],
      ['   ', 'validation.taxOffice.required'],
      ['x'.repeat(101), 'validation.taxOffice.tooLong'],
    ],
  },
  {
    path: 'customer.taxNumber',
    build: (taxNumber) => ({
      ...invoice,
      customer: { ...corporateCustomer, taxNumber },
    }),
    valid: ['1234567890', '1111111114'],
    invalid: [
      ['', 'validation.taxNumber.required'],
      ['   ', 'validation.taxNumber.required'],
      ['123456789', 'validation.taxNumber.format'],
      ['12345678900', 'validation.taxNumber.format'],
      ['123456789a', 'validation.taxNumber.format'],
      ['1234567899', 'validation.taxNumber.checkDigit'],
      ['1111111111', 'validation.taxNumber.checkDigit'],
      ['0000000000', 'validation.taxNumber.checkDigit'],
    ],
  },
  {
    path: 'invoiceNumber',
    build: (invoiceNumber) => ({ ...invoice, invoiceNumber }),
    valid: ['ABC2026000000001', '1A22026000000001', '0002026000000001'],
    invalid: [
      ['', 'validation.invoiceNumber.required'],
      ['   ', 'validation.invoiceNumber.required'],
      ['ABC202600000001', 'validation.invoiceNumber.format'],
      ['ABC20260000000001', 'validation.invoiceNumber.format'],
      ['abc2026000000001', 'validation.invoiceNumber.format'],
      ['ÇBC2026000000001', 'validation.invoiceNumber.format'],
      ['ABC202600000000A', 'validation.invoiceNumber.format'],
    ],
  },
  {
    path: 'issueDate',
    build: (issueDate) => ({ ...invoice, issueDate }),
    valid: ['2026-02-28', '2024-02-29'],
    invalid: [
      ['', 'validation.issueDate.required'],
      ['2026-02-30', 'validation.issueDate.invalid'],
      ['2025-02-29', 'validation.issueDate.invalid'],
      ['2026-13-01', 'validation.issueDate.invalid'],
      ['10.03.2026', 'validation.issueDate.invalid'],
      ['2026-3-1', 'validation.issueDate.invalid'],
      [' 2026-03-10 ', 'validation.issueDate.invalid'],
    ],
  },
  {
    path: 'dueDate',
    build: (dueDate) => ({ ...invoice, dueDate }),
    valid: ['2026-04-30', '2028-02-29'],
    invalid: [
      ['', 'validation.dueDate.required'],
      ['2026-02-30', 'validation.dueDate.invalid'],
      ['2026-04-31', 'validation.dueDate.invalid'],
      ['2026-13-01', 'validation.dueDate.invalid'],
      ['09.04.2026', 'validation.dueDate.invalid'],
      ['2026-4-9', 'validation.dueDate.invalid'],
      [' 2026-04-09 ', 'validation.dueDate.invalid'],
    ],
  },
  {
    path: 'items.0.description',
    build: (description) => ({ ...invoice, items: [{ ...item, description }] }),
    valid: ['x', 'x'.repeat(200), ` ${'x'.repeat(200)} `],
    invalid: [
      ['', 'validation.description.required'],
      ['   ', 'validation.description.required'],
      ['x'.repeat(201), 'validation.description.tooLong'],
    ],
  },
  {
    path: 'items.0.quantity',
    build: (quantity) => ({ ...invoice, items: [{ ...item, quantity }] }),
    valid: ['1', '9999'],
    invalid: [
      ['', 'validation.quantity.required'],
      ['   ', 'validation.quantity.required'],
      ['0', 'validation.quantity.invalid'],
      ['10000', 'validation.quantity.invalid'],
      // Becomes Infinity when converted to a number.
      ['9'.repeat(400), 'validation.quantity.invalid'],
      ['-1', 'validation.quantity.invalid'],
      ['+1', 'validation.quantity.invalid'],
      ['1,5', 'validation.quantity.invalid'],
      ['1.0', 'validation.quantity.invalid'],
      ['1e3', 'validation.quantity.invalid'],
      ['0x10', 'validation.quantity.invalid'],
      ['abc', 'validation.quantity.invalid'],
    ],
  },
  {
    path: 'items.0.unitPrice',
    build: (unitPrice) => ({ ...invoice, items: [{ ...item, unitPrice }] }),
    valid: ['0,01', '1000000', '1000000,00'],
    invalid: [
      ['', 'validation.unitPrice.required'],
      ['   ', 'validation.unitPrice.required'],
      ['1.250', 'validation.unitPrice.invalid'],
      ['abc', 'validation.unitPrice.invalid'],
      ['-5', 'validation.unitPrice.invalid'],
      ['0', 'validation.unitPrice.outOfRange'],
      ['0,00', 'validation.unitPrice.outOfRange'],
      ['1000000,01', 'validation.unitPrice.outOfRange'],
    ],
  },
  {
    path: 'items.0.vatRate',
    build: (vatRate) => ({ ...invoice, items: [{ ...item, vatRate }] }),
    valid: ['1', '10', '20'],
    invalid: [
      ['', 'validation.vatRate.required'],
      ['18', 'validation.vatRate.invalid'],
      ['0', 'validation.vatRate.invalid'],
      ['%20', 'validation.vatRate.invalid'],
      ['20.0', 'validation.vatRate.invalid'],
      [' 20 ', 'validation.vatRate.invalid'],
    ],
  },
]

describe.each(fields)('$path', ({ path, build, valid, invalid }) => {
  it.each(valid)('accepts "%s"', (value) => {
    expect(errorsOf(build(value))).toEqual([])
  })

  it.each(invalid)('rejects "%s" with only %s', (value, message) => {
    expect(errorsOf(build(value))).toEqual([error(path, message)])
  })
})

describe('converted item values', () => {
  it.each(['1250,50', '1250.50'])(
    'converts the unit price "%s" to 125050 kuruş',
    (unitPrice) => {
      const { items } = invoiceFormSchema.parse({
        ...invoice,
        items: [{ ...item, unitPrice }],
      })
      expect(items[0]?.unitPriceKurus).toBe(125050)
    },
  )

  it.each([
    ['0,01', 1],
    ['1000000,00', 100000000],
  ])('converts the price limit "%s" to %i kuruş', (unitPrice, kurus) => {
    const { items } = invoiceFormSchema.parse({
      ...invoice,
      items: [{ ...item, unitPrice }],
    })
    expect(items[0]?.unitPriceKurus).toBe(kurus)
  })
})

describe('items', () => {
  it.each([{ items: [] }, { items: undefined }])(
    'requires at least one item: $items',
    ({ items }) => {
      expect(errorsOf({ ...invoice, items })).toEqual([
        error('items', 'validation.items.required'),
      ])
    },
  )

  it('reports the index of the item with the error', () => {
    expect(
      errorsOf({ ...invoice, items: [item, { ...item, quantity: '0' }] }),
    ).toEqual([error('items.1.quantity', 'validation.quantity.invalid')])
  })
})

describe('due date rule', () => {
  const beforeIssueDate = error('dueDate', 'validation.dueDate.beforeIssueDate')
  const lateInvoice = {
    ...invoice,
    issueDate: '2026-03-10',
    dueDate: '2026-03-09',
  }

  it('rejects a due date before the issue date', () => {
    expect(errorsOf(lateInvoice)).toEqual([beforeIssueDate])
  })

  it.each(['2026-03-10', '2026-03-11', '2027-01-01'])(
    'accepts the due date %s for the issue date 2026-03-10',
    (dueDate) => {
      expect(errorsOf({ ...lateInvoice, dueDate })).toEqual([])
    },
  )

  it.each<{ reason: string; changes: object; otherError: FieldError }>([
    {
      reason: 'the invoice number is empty',
      changes: { invoiceNumber: '' },
      otherError: error('invoiceNumber', 'validation.invoiceNumber.required'),
    },
    {
      reason: 'a price is empty',
      changes: { items: [{ ...item, unitPrice: '' }] },
      otherError: error('items.0.unitPrice', 'validation.unitPrice.required'),
    },
    {
      reason: 'a price is invalid',
      changes: { items: [{ ...item, unitPrice: '1.250' }] },
      otherError: error('items.0.unitPrice', 'validation.unitPrice.invalid'),
    },
    {
      reason: 'a VAT rate is invalid',
      changes: { items: [{ ...item, vatRate: '18' }] },
      otherError: error('items.0.vatRate', 'validation.vatRate.invalid'),
    },
    {
      reason: 'the customer name is empty',
      changes: { customer: { ...individualCustomer, fullName: '' } },
      otherError: error('customer.fullName', 'validation.fullName.required'),
    },
    {
      reason: 'the customer type is invalid',
      changes: { customer: { ...individualCustomer, type: 'foundation' } },
      otherError: error('customer.type', 'validation.customerType.invalid'),
    },
    {
      reason: 'the item list is empty',
      changes: { items: [] },
      otherError: error('items', 'validation.items.required'),
    },
  ])('also runs when $reason', ({ changes, otherError }) => {
    expect(errorsOf({ ...lateInvoice, ...changes })).toEqual([
      otherError,
      beforeIssueDate,
    ])
  })

  // As plain text, each of these pairs has the due date before the issue date.
  it.each<{ issueDate?: string; dueDate?: string; expected: FieldError }>([
    {
      issueDate: '2026-03-10',
      dueDate: '',
      expected: error('dueDate', 'validation.dueDate.required'),
    },
    {
      issueDate: '2026-03-10',
      expected: error('dueDate', 'validation.dueDate.required'),
    },
    {
      issueDate: '2026-03-10',
      dueDate: '2026-02-30',
      expected: error('dueDate', 'validation.dueDate.invalid'),
    },
    {
      issueDate: '',
      dueDate: '2026-03-09',
      expected: error('issueDate', 'validation.issueDate.required'),
    },
    {
      dueDate: '2026-03-09',
      expected: error('issueDate', 'validation.issueDate.required'),
    },
    {
      issueDate: '2026-04-31',
      dueDate: '2026-03-09',
      expected: error('issueDate', 'validation.issueDate.invalid'),
    },
  ])(
    'does not run for issue date "$issueDate" and due date "$dueDate"',
    ({ issueDate, dueDate, expected }) => {
      expect(errorsOf({ ...invoice, issueDate, dueDate })).toEqual([expected])
    },
  )
})

describe('error messages', () => {
  it.each<{ name: string; input: object; errorCount: number }>([
    { name: 'every field is missing', input: {}, errorCount: 5 },
    {
      name: 'every field of an individual invoice is empty',
      input: {
        customer: { type: 'individual', fullName: '', tckn: '' },
        invoiceNumber: '',
        issueDate: '',
        dueDate: '',
        items: [{ description: '', quantity: '', unitPrice: '', vatRate: '' }],
      },
      errorCount: 9,
    },
    {
      name: 'every field of an individual invoice is invalid',
      input: {
        customer: {
          type: 'individual',
          fullName: 'x'.repeat(101),
          tckn: '11111111111',
        },
        invoiceNumber: 'abc',
        issueDate: '2026-02-30',
        dueDate: '2026-02-30',
        items: [
          {
            description: 'x'.repeat(201),
            quantity: '0',
            unitPrice: '1.250',
            vatRate: '18',
          },
        ],
      },
      errorCount: 9,
    },
    {
      name: 'every field of a corporate invoice is invalid',
      input: {
        customer: {
          type: 'corporate',
          companyName: 'x'.repeat(101),
          taxOffice: 'x'.repeat(101),
          taxNumber: '1111111111',
        },
        invoiceNumber: 'abc',
        issueDate: '2026-03-10',
        dueDate: '2026-03-09',
        items: [
          {
            description: 'x'.repeat(201),
            quantity: 'abc',
            unitPrice: '0',
            vatRate: 'abc',
          },
        ],
      },
      errorCount: 9,
    },
    {
      name: 'every value has the wrong type',
      input: {
        customer: null,
        invoiceNumber: 1,
        issueDate: 1,
        dueDate: null,
        items: 'abc',
      },
      errorCount: 5,
    },
  ])('are all translation keys when $name', ({ input, errorCount }) => {
    const messages = errorsOf(input).map(({ message }) => message)
    expect(messages).toHaveLength(errorCount)
    expect(messages.filter((message) => !(message in tr))).toEqual([])
  })

  // The dictionaries repeat the limits as text; the boundary tests above fix
  // the limits of the schema to the same numbers.
  it.each<{ key: TranslationKey; trLimits: string[]; enLimits: string[] }>([
    {
      key: 'validation.fullName.tooLong',
      trLimits: ['100'],
      enLimits: ['100'],
    },
    { key: 'validation.tckn.format', trLimits: ['11'], enLimits: ['11'] },
    {
      key: 'validation.companyName.tooLong',
      trLimits: ['100'],
      enLimits: ['100'],
    },
    {
      key: 'validation.taxOffice.tooLong',
      trLimits: ['100'],
      enLimits: ['100'],
    },
    { key: 'validation.taxNumber.format', trLimits: ['10'], enLimits: ['10'] },
    {
      key: 'validation.description.tooLong',
      trLimits: ['200'],
      enLimits: ['200'],
    },
    {
      key: 'validation.quantity.invalid',
      trLimits: ['1', '9999'],
      enLimits: ['1', '9999'],
    },
    {
      key: 'validation.unitPrice.outOfRange',
      trLimits: ['0,01', '1 milyon'],
      enLimits: ['0.01', '1 million'],
    },
  ])('$key mentions the limits', ({ key, trLimits, enLimits }) => {
    expect(tr[key].match(/\d(?:[\d.,]*\d)?(?: milyon| million)?/g)).toEqual(
      trLimits,
    )
    expect(en[key].match(/\d(?:[\d.,]*\d)?(?: milyon| million)?/g)).toEqual(
      enLimits,
    )
  })
})
