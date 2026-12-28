import { z } from 'zod'
import { parsePriceToKurus } from '../calculation/parsePrice.ts'
import { VAT_RATES } from '../calculation/vatRate.ts'
import type { TranslationKey } from '../i18n/tr.ts'
import { isValidTaxNumber, isValidTckn } from './checkDigits.ts'

const MAX_NAME_LENGTH = 100
const MAX_DESCRIPTION_LENGTH = 200
const MAX_QUANTITY = 9999
const MIN_UNIT_PRICE_KURUS = 1
const MAX_UNIT_PRICE_KURUS = 100_000_000

// Zod accepts any string as an error message. Passing every message through a
// `TranslationKey` parameter makes TypeScript reject keys that do not exist.
function errorKey(key: TranslationKey): TranslationKey {
  return key
}

// The checks after "required" are chained with `.pipe()`, which stops at the
// first error. `abort: true` would do the same, but it also makes Zod skip the
// due date rule at the end of this file.

function requiredValue(requiredKey: TranslationKey) {
  return z.string({ error: requiredKey }).min(1, { error: requiredKey })
}

function requiredText(requiredKey: TranslationKey) {
  return z.string({ error: requiredKey }).trim().min(1, { error: requiredKey })
}

function requiredDate(requiredKey: TranslationKey, invalidKey: TranslationKey) {
  return requiredValue(requiredKey).pipe(z.iso.date({ error: invalidKey }))
}

const individualCustomerSchema = z.object({
  type: z.literal('individual'),
  fullName: requiredText('validation.fullName.required').max(MAX_NAME_LENGTH, {
    error: errorKey('validation.fullName.tooLong'),
  }),
  tckn: requiredText('validation.tckn.required')
    .pipe(
      z.string().regex(/^\d{11}$/, {
        error: errorKey('validation.tckn.format'),
      }),
    )
    .pipe(
      z.string().refine(isValidTckn, {
        error: errorKey('validation.tckn.checkDigit'),
      }),
    ),
})

const corporateCustomerSchema = z.object({
  type: z.literal('corporate'),
  companyName: requiredText('validation.companyName.required').max(
    MAX_NAME_LENGTH,
    { error: errorKey('validation.companyName.tooLong') },
  ),
  taxOffice: requiredText('validation.taxOffice.required').max(
    MAX_NAME_LENGTH,
    { error: errorKey('validation.taxOffice.tooLong') },
  ),
  taxNumber: requiredText('validation.taxNumber.required')
    .pipe(
      z.string().regex(/^\d{10}$/, {
        error: errorKey('validation.taxNumber.format'),
      }),
    )
    .pipe(
      z.string().refine(isValidTaxNumber, {
        error: errorKey('validation.taxNumber.checkDigit'),
      }),
    ),
})

const customerSchema = z.discriminatedUnion(
  'type',
  [individualCustomerSchema, corporateCustomerSchema],
  {
    // The input of this error is the whole customer, not only its type.
    error: ({ input }) =>
      hasCustomerType(input)
        ? errorKey('validation.customerType.invalid')
        : errorKey('validation.customerType.required'),
  },
)

function hasCustomerType(customer: unknown): boolean {
  return (
    typeof customer === 'object' &&
    customer !== null &&
    'type' in customer &&
    customer.type !== undefined &&
    customer.type !== ''
  )
}

// The fields that decide the amounts of an item.
const lineFields = {
  quantity: requiredText('validation.quantity.required')
    .pipe(
      z.string().regex(/^\d+$/, {
        error: errorKey('validation.quantity.invalid'),
      }),
    )
    .transform(Number)
    .refine((quantity) => quantity >= 1 && quantity <= MAX_QUANTITY, {
      error: errorKey('validation.quantity.invalid'),
    }),
  unitPrice: requiredText('validation.unitPrice.required')
    .transform((text, ctx) => {
      const priceKurus = parsePriceToKurus(text)
      if (priceKurus === null) {
        ctx.addIssue(errorKey('validation.unitPrice.invalid'))
        return z.NEVER
      }
      return priceKurus
    })
    .refine(
      (priceKurus) =>
        priceKurus >= MIN_UNIT_PRICE_KURUS &&
        priceKurus <= MAX_UNIT_PRICE_KURUS,
      { error: errorKey('validation.unitPrice.outOfRange') },
    ),
  vatRate: requiredValue('validation.vatRate.required').transform(
    (text, ctx) => {
      const vatRate = VAT_RATES.find((rate) => String(rate) === text)
      if (vatRate === undefined) {
        ctx.addIssue(errorKey('validation.vatRate.invalid'))
        return z.NEVER
      }
      return vatRate
    },
  ),
}

// The form field holds a price as text; the output matches `InvoiceLine`.
function renameUnitPrice<T extends { unitPrice: number }>({
  unitPrice,
  ...item
}: T) {
  return { ...item, unitPriceKurus: unitPrice }
}

/** The same rules as for an item of the form, but without the description. */
export const invoiceLineSchema = z.object(lineFields).transform(renameUnitPrice)

const itemSchema = z
  .object({
    description: requiredText('validation.description.required').max(
      MAX_DESCRIPTION_LENGTH,
      { error: errorKey('validation.description.tooLong') },
    ),
    ...lineFields,
  })
  .transform(renameUnitPrice)

const issueDateSchema = requiredDate(
  'validation.issueDate.required',
  'validation.issueDate.invalid',
)
const dueDateSchema = requiredDate(
  'validation.dueDate.required',
  'validation.dueDate.invalid',
)
const datesSchema = z.object({
  issueDate: issueDateSchema,
  dueDate: dueDateSchema,
})

export const invoiceFormSchema = z
  .object({
    customer: customerSchema,
    invoiceNumber: requiredText('validation.invoiceNumber.required').pipe(
      z.string().regex(/^[A-Z\d]{3}\d{13}$/, {
        error: errorKey('validation.invoiceNumber.format'),
      }),
    ),
    issueDate: issueDateSchema,
    dueDate: dueDateSchema,
    items: z
      .array(itemSchema, { error: errorKey('validation.items.required') })
      .min(1, { error: errorKey('validation.items.required') }),
  })
  // Dates in YYYY-MM-DD format sort correctly as text.
  .refine(({ issueDate, dueDate }) => dueDate >= issueDate, {
    path: ['dueDate'],
    error: errorKey('validation.dueDate.beforeIssueDate'),
    // By default Zod skips this rule when another field has certain errors.
    // It only needs the two dates, so it runs whenever both are valid.
    when: ({ value }) => datesSchema.safeParse(value).success,
  })

/** The values of the form fields: all of them are text. */
export type InvoiceFormInput = z.input<typeof invoiceFormSchema>

/** The validated values. Its items can be used as `InvoiceLine`. */
export type InvoiceFormOutput = z.output<typeof invoiceFormSchema>
