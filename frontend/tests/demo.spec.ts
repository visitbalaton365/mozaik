import { expect, test, type Page } from '@playwright/test'

async function role(page: Page, name: 'Admin' | 'Vendég' | 'Szolgáltató') {
  await page.getByRole('button', { name: /Profilváltás/ }).click()
  await page.getByRole('menuitem', { name, exact: true }).click()
  await expect(page.getByRole('button', { name: 'Profilváltás: ' + name })).toBeVisible()
}
const click = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
const follow = (page: Page, name: string) => page.getByRole('link', { name, exact: true }).click()

test('a szabad szobától a három partner által elfogadott foglalásig', async ({ page }) => {
  await page.goto('/')
  await role(page, 'Szolgáltató')
  await follow(page, 'Adatok ellenőrzése')
  await click(page, 'Adatok megerősítése')
  await click(page, 'Új felajánlás')
  await expect(page.getByLabel('Kedvezmény (%)')).toHaveValue('20')
  await click(page, 'Felajánlás aktiválása')
  await expect(page.getByText(/Elkészült a Gastro/)).toBeVisible()
  await follow(page, 'Ellenőrzés adminként')
  const proposal = page
    .getByRole('article')
    .filter({ hasText: 'Gastro Bringa hétvége' })
    .filter({ hasText: 'Javaslat' })
  await proposal.getByRole('button', { name: 'Javaslat ellenőrzése' }).click()
  await page.getByLabel('Csomag neve').fill('Füredi próbahétvége')
  await click(page, 'Jóváhagyás és közzététel')
  await role(page, 'Vendég')
  await follow(page, 'Füredi próbahétvége')
  await click(page, 'Csomag megrendelése')
  await page.getByRole('checkbox', { name: /Elfogadom/ }).check()
  await click(page, 'Megrendelés elküldése')
  const booking = page.getByRole('article').filter({ hasText: 'Füredi próbahétvége' })
  const status = booking.locator('.status')
  await expect(status).toHaveText('Szolgáltatói jóváhagyásra vár')
  await role(page, 'Szolgáltató')
  await follow(page, 'Rendelések')
  await booking.getByRole('button', { name: 'Elfogadom' }).click()
  const active = page.getByLabel('Aktív szolgáltató')
  await active.selectOption({ label: 'VasMacska Étterem (1 feladat)' })
  await booking.getByRole('button', { name: 'Elfogadom' }).click()
  await expect(status).toHaveText('Szolgáltatói jóváhagyásra vár')
  await active.selectOption({ label: 'KékÖböl Bringakölcsönző (1 feladat)' })
  await booking.getByRole('button', { name: 'Elfogadom' }).click()
  await expect(status).toHaveText('Visszaigazolva')
  await role(page, 'Vendég')
  await follow(page, 'Foglalásaim')
  await page.reload()
  await expect(booking.getByText(/A foglalásod végleges/)).toBeVisible()
  await expect(booking.getByText('Elfogadva', { exact: true })).toHaveCount(3)
})

test('mobilon ékezetmentes keresés, kedvencek, NTAK-minta és partner ellenőrzése', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByPlaceholder('Csomag, élmény vagy település').fill('siofok')
  await click(page, 'Keresés')
  await expect(page.getByRole('link', { name: 'Gastro Bringa hétvége' })).toHaveCount(0)
  await click(page, 'Kedvencekhez: Wellness a vízparton')
  await click(page, 'Menü')
  await follow(page, 'Kedvencek')
  await expect(page.getByRole('link', { name: 'Wellness a vízparton' })).toBeVisible()
  await click(page, 'Menü')
  await follow(page, 'Szolgáltatóknak')
  await click(page, 'NTAK-minta betöltése')
  await expect(page.getByLabel('Cégnév')).toHaveValue('Kék Terasz Kft.')
  await click(page, 'Jelentkezés elküldése')
  await follow(page, 'Ellenőrzés adminként')
  const application = page.getByRole('article').filter({ hasText: 'Kék Terasz Apartman' })
  await application.getByRole('button', { name: 'Partner jóváhagyása' }).click()
  await expect(application).toHaveCount(0)
  await click(page, 'Menü')
  await follow(page, 'Szolgáltatók')
  await page.getByRole('searchbox').fill('terasz')
  await expect(page.getByText('Kék Terasz Apartman')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

test('a telepíthető kiadás hálózat nélkül is betölthető, külső API nélkül', async ({
  page,
  context,
  baseURL,
}) => {
  const requests: string[] = []
  page.on('request', (req) => {
    if (!req.url().startsWith(baseURL + '/') || ['xhr', 'fetch'].includes(req.resourceType()))
      requests.push(req.url())
  })
  await page.goto('/')
  await expect(page.locator('link[rel=manifest]')).toHaveAttribute('href', '/manifest.webmanifest')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await context.setOffline(true)
  await page.reload()
  await follow(page, 'Gastro Bringa hétvége')
  await expect(page.getByRole('heading', { name: 'Gastro Bringa hétvége' })).toBeVisible()
  await expect
    .poll(() => page.locator('img.trip-cover').evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0)
  expect(requests).toEqual([])
})
