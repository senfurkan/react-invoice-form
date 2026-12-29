import { expect, test } from '@playwright/test'
import { expectSummary, invalidFields, itemRow, openForm } from './helpers.ts'

const DUE_DATE_ERROR =
  'Fatura tarihiyle aynı veya daha sonraki bir vade tarihi seçin.'

test('the due date error follows changes of the issue date', async ({
  page,
}) => {
  await openForm(page)
  const issueDate = page.getByLabel('Fatura tarihi')
  const dueDate = page.getByLabel('Vade tarihi')

  await issueDate.fill('2026-03-15')
  await dueDate.fill('2026-03-10')
  await dueDate.blur()

  await expect(page.getByText(DUE_DATE_ERROR)).toBeVisible()
  await expect(dueDate).toHaveAttribute('aria-invalid', 'true')

  // Only the issue date changes; the due date is not touched again.
  await issueDate.fill('2026-03-05')

  await expect(page.getByText(DUE_DATE_ERROR)).toHaveCount(0)
  await expect(dueDate).not.toHaveAttribute('aria-invalid')

  await issueDate.fill('2026-03-20')

  await expect(page.getByText(DUE_DATE_ERROR)).toBeVisible()
  await expect(dueDate).toHaveAttribute('aria-invalid', 'true')
})

test('the invalid demo data shows each mistake and focuses the first one', async ({
  page,
}) => {
  await openForm(page)

  await page.getByRole('button', { name: 'Hatalı veriyle doldur' }).click()

  const tckn = page.getByLabel('T.C. kimlik numarası')
  await expect(tckn).toBeFocused()
  await expect(tckn).toHaveAttribute('aria-invalid', 'true')
  await expect(tckn).toHaveAccessibleDescription(
    'Deneme için: 12345678950 T.C. kimlik numarası geçerli değil. Rakamları kontrol edin.',
  )

  await expect(page.getByLabel('Fatura numarası')).toHaveAccessibleDescription(
    'Örnek: ABC2026000000001 3 büyük harf (A-Z) veya rakam, ardından 13 rakam girin.',
  )
  await expect(page.getByLabel('Vade tarihi')).toHaveAccessibleDescription(
    DUE_DATE_ERROR,
  )
  await expect(
    itemRow(page, 2).getByLabel('Birim fiyat'),
  ).toHaveAccessibleDescription(
    'Örnek: 1250,50 Fiyatı binlik ayırıcı olmadan girin.',
  )
  await expect(
    itemRow(page, 3).getByLabel('Açıklama'),
  ).toHaveAccessibleDescription('Açıklama girin.')
  await expect(itemRow(page, 3).getByLabel('Adet')).toHaveAccessibleDescription(
    '1 ile 9999 arasında bir tam sayı girin.',
  )
  // Exactly these six fields, and no other.
  await expect(invalidFields(page)).toHaveCount(6)
})

test('a price with a thousands separator is not counted, and both decimal separators work', async ({
  page,
}) => {
  await openForm(page)
  const unitPrice = itemRow(page, 1).getByLabel('Birim fiyat')
  const priceError = page.getByText('Fiyatı binlik ayırıcı olmadan girin.')

  await itemRow(page, 1).getByLabel('Açıklama').fill('Danışmanlık')
  await unitPrice.fill('1.250')

  // Not counted at once, but the error waits until the user leaves the field.
  await expectSummary(page, {
    subtotal: '₺0,00',
    vat: '₺0,00',
    grandTotal: '₺0,00',
  })
  await expect(priceError).toHaveCount(0)

  await unitPrice.press('Tab')

  await expect(priceError).toBeVisible()
  await expect(unitPrice).toHaveAttribute('aria-invalid', 'true')

  await unitPrice.fill('1250,50')

  await expect(priceError).toHaveCount(0)
  await expectSummary(page, {
    subtotal: '₺1.250,50',
    vat: '₺250,10',
    grandTotal: '₺1.500,60',
  })

  await unitPrice.fill('1250.50')

  await expect(priceError).toHaveCount(0)
  await expectSummary(page, {
    subtotal: '₺1.250,50',
    vat: '₺250,10',
    grandTotal: '₺1.500,60',
  })
})
