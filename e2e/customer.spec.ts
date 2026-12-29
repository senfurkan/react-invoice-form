import { expect, test } from '@playwright/test'
import { openForm, submitButton } from './helpers.ts'

test('switching the customer type keeps the typed TCKN and shows no early errors', async ({
  page,
}) => {
  await openForm(page)
  await page.getByLabel('T.C. kimlik numarası').fill('12345678950')

  await page.getByRole('radio', { name: 'Kurumsal' }).check()

  await expect(page.getByLabel('T.C. kimlik numarası')).toHaveCount(0)
  const companyName = page.getByLabel('Şirket unvanı')
  const taxOffice = page.getByLabel('Vergi dairesi')
  const taxNumber = page.getByLabel('Vergi numarası')
  for (const field of [companyName, taxOffice, taxNumber]) {
    await expect(field).toBeVisible()
    await expect(field).not.toHaveAttribute('aria-invalid')
  }
  await expect(page.getByText('Şirket unvanını girin.')).toHaveCount(0)

  await submitButton(page).click()

  await expect(page.getByText('Şirket unvanını girin.')).toBeVisible()
  await expect(page.getByText('Vergi dairesini girin.')).toBeVisible()
  await expect(page.getByText('Vergi numarasını girin.')).toBeVisible()
  await expect(companyName).toBeFocused()

  await page.getByRole('radio', { name: 'Bireysel' }).check()

  await expect(page.getByLabel('T.C. kimlik numarası')).toHaveValue(
    '12345678950',
  )
  await expect(companyName).toHaveCount(0)
})
