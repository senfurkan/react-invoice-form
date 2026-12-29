import { expect, test } from '@playwright/test'
import { expectSummary, fillItem, openForm, submitButton } from './helpers.ts'

test('switching to English translates errors and labels, keeps the values and is remembered', async ({
  page,
}) => {
  await openForm(page)
  await page.getByLabel('Ad soyad').fill('Elif Örnek')
  await fillItem(page, 1, {
    description: 'Danışmanlık',
    quantity: '1',
    unitPrice: '1249,90',
    vatRate: '%20',
  })
  await submitButton(page).click()
  await expect(page.getByText('T.C. kimlik numarasını girin.')).toBeVisible()
  await expect(page.getByText('Fatura numarasını girin.')).toBeVisible()
  await expectSummary(page, {
    subtotal: '₺1.249,90',
    vat: '₺249,98',
    grandTotal: '₺1.499,88',
  })

  await page.getByRole('button', { name: 'EN – English' }).click()

  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Create invoice' }),
  ).toBeVisible()
  await expect(
    page.getByText('Enter the Turkish ID number (TCKN).'),
  ).toBeVisible()
  await expect(page.getByText('Enter the invoice number.')).toBeVisible()
  await expect(page.getByText('T.C. kimlik numarasını girin.')).toHaveCount(0)

  await expect(page.getByLabel('Full name')).toHaveValue('Elif Örnek')
  const row = page.getByRole('group', { name: 'Item 1', exact: true })
  await expect(row.getByLabel('Description')).toHaveValue('Danışmanlık')
  await expect(row.getByLabel('Unit price')).toHaveValue('1249,90')
  await expectSummary(
    page,
    { subtotal: '₺1,249.90', vat: '₺249.98', grandTotal: '₺1,499.88' },
    ['Subtotal', 'VAT', 'Grand total'],
  )

  await page.reload()

  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Create invoice' }),
  ).toBeVisible()
  await expect(page.getByLabel('Full name')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'EN – English' }),
  ).toHaveAttribute('aria-pressed', 'true')
})
