import type { Page } from '@playwright/test'
export async function enterDemo(page: Page, route: string) {
  await page.goto(route)
  await page.getByLabel('Jelszó', { exact: true }).fill('demo')
  await page.getByRole('button', { name: 'Belépés', exact: true }).click()
}
