import { expect, test } from '@playwright/test'
import { openForm } from './helpers.ts'

test('opens in Turkish in an English browser, without errors', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => {
    errors.push(error.message)
  })
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text())
    }
  })

  await openForm(page)

  // The browser asks for English, so this proves the default language.
  expect(await page.evaluate(() => navigator.language)).toBe('en-US')
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
  await expect(page).toHaveTitle('Fatura oluştur')
  await expect(
    page.getByRole('button', { name: 'Faturayı oluştur' }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'TR – Türkçe' }),
  ).toHaveAttribute('aria-pressed', 'true')
  expect(errors).toEqual([])
})
