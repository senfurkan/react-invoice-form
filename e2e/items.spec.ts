import { expect, test } from '@playwright/test'
import {
  expectSummary,
  fillItem,
  itemRow,
  openForm,
  submitButton,
} from './helpers.ts'

const QUANTITY_ERROR = '1 ile 9999 arasında bir tam sayı girin.'

test('removing a row keeps the other rows with their values and errors', async ({
  page,
}) => {
  await openForm(page)
  await fillItem(page, 1, {
    description: 'Danışmanlık',
    quantity: '2',
    unitPrice: '100',
    vatRate: '%20',
  })
  await fillItem(page, 2, {
    description: 'Barındırma',
    quantity: '0',
    unitPrice: '300',
    vatRate: '%20',
  })
  await fillItem(page, 3, {
    description: 'Teknik destek',
    quantity: '3',
    unitPrice: '50',
    vatRate: '%10',
  })

  // Only the second row has an error, and it is not counted.
  await expect(itemRow(page, 2).getByText(QUANTITY_ERROR)).toBeVisible()
  await expect(page.getByText(QUANTITY_ERROR)).toHaveCount(1)
  await expectSummary(page, {
    subtotal: '₺350,00',
    vat: '₺55,00',
    grandTotal: '₺405,00',
  })

  await page.getByRole('button', { name: 'Kaldır Kalem 1' }).click()

  await expect(itemRow(page, 3)).toHaveCount(0)

  const first = itemRow(page, 1)
  await expect(first.getByLabel('Açıklama')).toHaveValue('Barındırma')
  await expect(first.getByLabel('Adet')).toHaveValue('0')
  await expect(first.getByLabel('Birim fiyat')).toHaveValue('300')
  await expect(first.getByText(QUANTITY_ERROR)).toBeVisible()
  await expect(first.getByLabel('Adet')).toHaveAttribute('aria-invalid', 'true')

  const second = itemRow(page, 2)
  await expect(second.getByLabel('Açıklama')).toHaveValue('Teknik destek')
  await expect(second.getByLabel('Adet')).toHaveValue('3')
  await expect(second.getByLabel('Birim fiyat')).toHaveValue('50')
  await expect(second.getByLabel('KDV oranı')).toHaveValue('10')
  await expect(second.getByText(QUANTITY_ERROR)).toHaveCount(0)

  await expect(page.getByText(QUANTITY_ERROR)).toHaveCount(1)
  await expectSummary(page, {
    subtotal: '₺150,00',
    vat: '₺15,00',
    grandTotal: '₺165,00',
  })
})

test('a row added after a submit shows no errors in fields not reached yet, also after another row is removed', async ({
  page,
}) => {
  await openForm(page)
  await fillItem(page, 1, {
    description: 'Danışmanlık',
    quantity: '1',
    unitPrice: '100',
  })
  await fillItem(page, 2, {
    description: 'Barındırma',
    quantity: '1',
    unitPrice: '200',
  })
  await submitButton(page).click()
  await expect(page.getByText('Ad soyad girin.')).toBeVisible()

  await page.getByRole('button', { name: 'Kalem ekle' }).click()
  const added = itemRow(page, 3)
  await added.getByLabel('Açıklama').fill('Teknik destek')
  await expect(added.getByText('Birim fiyat girin.')).toHaveCount(0)

  await page.getByRole('button', { name: 'Kaldır Kalem 1' }).click()

  await expect(itemRow(page, 3)).toHaveCount(0)
  const moved = itemRow(page, 2)
  await expect(moved.getByLabel('Açıklama')).toHaveValue('Teknik destek')
  await expect(moved.getByLabel('Birim fiyat')).toHaveValue('')
  // The user never reached the unit price of this row.
  await expect(moved.getByText('Birim fiyat girin.')).toHaveCount(0)
  await expect(moved.getByLabel('Birim fiyat')).not.toHaveAttribute(
    'aria-invalid',
  )
})
