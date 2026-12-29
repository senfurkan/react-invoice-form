import { expect, test, type Page } from '@playwright/test'
import {
  expectSummary,
  fillIndividualCustomer,
  fillInvoiceDetails,
  fillItem,
  fillValidInvoice,
  invalidFields,
  itemRow,
  openForm,
  submitButton,
  successMessage,
} from './helpers.ts'

const DUPLICATE_ERROR =
  'Bu fatura numarası zaten kullanılmış. Farklı bir numara girin.'
const CONNECTION_ERROR =
  'Fatura gönderilemedi. Bağlantınızı kontrol edip tekrar deneyin.'

async function expectEmptyForm(page: Page): Promise<void> {
  await expect(page.getByLabel('Ad soyad')).toHaveValue('')
  await expect(page.getByLabel('T.C. kimlik numarası')).toHaveValue('')
  await expect(page.getByLabel('Fatura numarası')).toHaveValue('')
  await expect(page.getByLabel('Fatura tarihi')).toHaveValue('')
  await expect(page.getByLabel('Vade tarihi')).toHaveValue('')
  await expect(itemRow(page, 2)).toHaveCount(0)
  const row = itemRow(page, 1)
  await expect(row.getByLabel('Açıklama')).toHaveValue('')
  await expect(row.getByLabel('Adet')).toHaveValue('1')
  await expect(row.getByLabel('Birim fiyat')).toHaveValue('')
  await expect(invalidFields(page)).toHaveCount(0)
  await expectSummary(page, {
    subtotal: '₺0,00',
    vat: '₺0,00',
    grandTotal: '₺0,00',
  })
}

test('a valid individual invoice is created and the form starts over', async ({
  page,
}) => {
  await openForm(page)
  await fillIndividualCustomer(page)
  await fillInvoiceDetails(page, 'ABC2026000000777')
  await fillItem(page, 1, {
    description: 'Yazılım lisansı',
    quantity: '3',
    unitPrice: '1249,90',
    vatRate: '%20',
  })
  await fillItem(page, 2, {
    description: 'Kurulum hizmeti',
    quantity: '2',
    unitPrice: '85,50',
    vatRate: '%10',
  })
  await fillItem(page, 3, {
    description: 'Kargo',
    quantity: '4',
    unitPrice: '45,75',
    vatRate: '%1',
  })

  await expectSummary(page, {
    subtotal: '₺4.103,70',
    vat: '₺768,87',
    grandTotal: '₺4.872,57',
  })

  await submitButton(page).click()

  const success = successMessage(page)
  await expect(success).toBeVisible()
  await expect(success).toBeFocused()
  await expect(success).toContainText('ABC2026000000777')
  await expect(success).toContainText('₺4.872,57')
  await expectEmptyForm(page)
})

test('a used invoice number is shown on its field, and a new number succeeds', async ({
  page,
}) => {
  await openForm(page)

  await page.getByRole('button', { name: 'Sunucu hatası oluştur' }).click()

  const invoiceNumber = page.getByLabel('Fatura numarası')
  await expect(page.getByText(DUPLICATE_ERROR)).toBeVisible()
  await expect(invoiceNumber).toHaveAccessibleDescription(
    `Örnek: ABC2026000000001 ${DUPLICATE_ERROR}`,
  )
  await expect(invoiceNumber).toBeFocused()
  await expect(invoiceNumber).toHaveValue('DMO2026000000001')
  await expect(page.getByLabel('Şirket unvanı')).toHaveValue(
    'Örnek Bilişim Hizmetleri Ltd. Şti.',
  )
  await expect(page.getByLabel('Vergi numarası')).toHaveValue('1234567890')
  await expect(itemRow(page, 2).getByLabel('Açıklama')).toHaveValue(
    'Teknik dokümantasyon',
  )
  await expect(successMessage(page)).toHaveCount(0)

  await invoiceNumber.fill('DMO2026000000002')
  await expect(page.getByText(DUPLICATE_ERROR)).toHaveCount(0)
  await submitButton(page).click()

  await expect(successMessage(page)).toBeFocused()
  await expect(successMessage(page)).toContainText('DMO2026000000002')
})

test('without a connection the values stay, and submitting again succeeds', async ({
  page,
  context,
}) => {
  await openForm(page)
  await fillValidInvoice(page, 'ABC2026000000555')

  await context.setOffline(true)
  await submitButton(page).click()

  const failure = page.getByRole('alert')
  await expect(failure).toHaveText(CONNECTION_ERROR)
  await expect(page.getByLabel('Ad soyad')).toHaveValue('Elif Örnek')
  await expect(page.getByLabel('Fatura numarası')).toHaveValue(
    'ABC2026000000555',
  )
  await expect(itemRow(page, 1).getByLabel('Birim fiyat')).toHaveValue('1000')
  await expect(successMessage(page)).toHaveCount(0)

  await context.setOffline(false)
  await submitButton(page).click()

  await expect(successMessage(page)).toBeFocused()
  await expect(successMessage(page)).toContainText('ABC2026000000555')
  await expect(page.getByText(CONNECTION_ERROR)).toHaveCount(0)
})

for (const viewport of [
  { name: 'desktop', width: 1280, height: 800 },
  { name: '360 px', width: 360, height: 740 },
]) {
  test(`one mouse press on submit is not lost when a field error appears (${viewport.name})`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await openForm(page)
    // The last empty required field before the button, so that both are on
    // screen and the new error appears between them.
    const unitPrice = itemRow(page, 1).getByLabel('Birim fiyat')
    await unitPrice.focus()
    const button = submitButton(page)
    await button.scrollIntoViewIfNeeded()
    await expect(unitPrice).toBeFocused()
    await expect(invalidFields(page)).toHaveCount(0)

    const box = await button.boundingBox()
    if (box === null) {
      throw new Error('The submit button has no position on screen.')
    }
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.up()

    // Errors of the whole form, not only of the field that lost the focus.
    await expect(page.getByText('Ad soyad girin.')).toBeVisible()
    await expect(page.getByText('Birim fiyat girin.')).toBeVisible()
    await expect(page.getByLabel('Ad soyad')).toBeFocused()
  })
}

test('a double click on submit creates the invoice once', async ({ page }) => {
  // The fake API waits one second. Controlling the clock lets both clicks
  // reach that wait before any answer, and lets every answer arrive before
  // the result is checked.
  await page.clock.install()
  await openForm(page)
  await fillValidInvoice(page, 'ABC2026000000999')
  await page.clock.pauseAt(Date.now() + 60_000)

  await submitButton(page).dblclick()
  await expect(
    page.getByRole('button', { name: 'Gönderiliyor…' }),
  ).toBeVisible()
  await page.clock.runFor(5_000)

  await expect(successMessage(page)).toBeFocused()
  await expect(successMessage(page)).toContainText('ABC2026000000999')
  await expect(page.getByText(DUPLICATE_ERROR)).toHaveCount(0)
  await expect(invalidFields(page)).toHaveCount(0)
})
