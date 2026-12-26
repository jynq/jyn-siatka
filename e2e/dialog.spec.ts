import { expect, test } from '@playwright/test'
import { pl } from '../src/i18n/locales/pl.ts'

const { crew } = pl

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: crew.paste }).click()
})

test('returns focus to the button that opened the dialog', async ({ page }) => {
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('button', { name: crew.paste })).toBeFocused()
})

test('stays open when a text selection ends on the backdrop', async ({ page }) => {
  const textbox = page.getByRole('dialog').getByRole('textbox')
  await textbox.fill('Ania 7')
  await textbox.hover()
  await page.mouse.down()
  await page.mouse.move(20, 20)
  await page.mouse.up()
  await expect(textbox).toHaveValue('Ania 7')

  await page.mouse.click(20, 20)
  await expect(page.getByRole('dialog')).toBeHidden()
})
