import { test, expect } from '@playwright/test'
test.use({ launchOptions: { args: ['--enable-unsafe-swiftshader'] } })
test('Volumes locaux sans connexion externe', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route('**/*', (route) =>
    route.request().url().startsWith('http://127.0.0.1') || route.request().url().startsWith('blob:')
      ? route.continue()
      : route.abort(),
  )
  await page.goto('/')
  await page.getByRole('button', { name: '3D', exact: true }).click()
  await expect(page.locator('.volume canvas')).toBeVisible()
  await expect(page.locator('.label3d')).toHaveCount(5, { timeout: 10000 })
  await page.getByLabel('Inclinaison').click()
  await page.getByLabel('Rotation').click()
  await page.locator('.segmented button').last().click()
  await expect(page.locator('.legend')).toContainText('Ménages')
  await page.getByRole('button', { name: '2D', exact: true }).click()
  await expect(page.locator('.plane')).toBeVisible()
  expect(errors).toEqual([])
})
