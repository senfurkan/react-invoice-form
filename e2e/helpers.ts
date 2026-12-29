import { expect, type Locator, type Page } from '@playwright/test'

// The expected texts are written by hand on purpose: the tests check what the
// user sees, not that the app agrees with its own dictionaries.

export interface ItemValues {
  description: string
  quantity: string
  unitPrice: string
  /** The visible option text, for example "%20". */
  vatRate?: string
}

export async function openForm(page: Page): Promise<void> {
  await page.goto('./')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Fatura oluştur' }),
  ).toBeVisible()
}

/** An item row, found by its visible name, for example "Kalem 2". */
export function itemRow(page: Page, position: number): Locator {
  return page.getByRole('group', { name: `Kalem ${position}`, exact: true })
}

export function submitButton(page: Page): Locator {
  return page.getByRole('button', { name: 'Faturayı oluştur' })
}

export function successMessage(page: Page): Locator {
  return page.getByRole('region', { name: 'Fatura oluşturuldu' })
}

/** Fills the row at the given position, adding rows until it exists. */
export async function fillItem(
  page: Page,
  position: number,
  { description, quantity, unitPrice, vatRate }: ItemValues,
): Promise<void> {
  const row = itemRow(page, position)
  if ((await row.count()) === 0) {
    await page.getByRole('button', { name: 'Kalem ekle' }).click()
  }
  await row.getByLabel('Açıklama').fill(description)
  await row.getByLabel('Adet').fill(quantity)
  await row.getByLabel('Birim fiyat').fill(unitPrice)
  if (vatRate !== undefined) {
    await row.getByLabel('KDV oranı').selectOption({ label: vatRate })
  }
}

export async function fillIndividualCustomer(page: Page): Promise<void> {
  await page.getByLabel('Ad soyad').fill('Elif Örnek')
  await page.getByLabel('T.C. kimlik numarası').fill('12345678950')
}

export async function fillInvoiceDetails(
  page: Page,
  invoiceNumber = 'ABC2026000000123',
): Promise<void> {
  await page.getByLabel('Fatura numarası').fill(invoiceNumber)
  await page.getByLabel('Fatura tarihi').fill('2026-03-15')
  await page.getByLabel('Vade tarihi').fill('2026-04-14')
}

/** A valid individual invoice with one item of ₺1.200,00 in total. */
export async function fillValidInvoice(
  page: Page,
  invoiceNumber?: string,
): Promise<void> {
  await fillIndividualCustomer(page)
  await fillInvoiceDetails(page, invoiceNumber)
  await fillItem(page, 1, {
    description: 'Web tasarım hizmeti',
    quantity: '1',
    unitPrice: '1000',
    vatRate: '%20',
  })
}

export interface SummaryAmounts {
  subtotal: string
  vat: string
  grandTotal: string
}

/** Checks the amounts of the summary in the order that the user reads them. */
export async function expectSummary(
  page: Page,
  { subtotal, vat, grandTotal }: SummaryAmounts,
  labels: readonly [string, string, string] = [
    'Ara toplam',
    'KDV',
    'Genel toplam',
  ],
): Promise<void> {
  const summary = page.getByRole('region', {
    name: /^(Fatura özeti|Invoice summary)$/,
  })
  await expect(summary.getByRole('term')).toHaveText([...labels])
  await expect(summary.getByRole('definition')).toHaveText([
    subtotal,
    vat,
    grandTotal,
  ])
}

/** The fields that assistive technology announces as invalid. */
export function invalidFields(page: Page): Locator {
  return page.locator('[aria-invalid="true"]')
}
