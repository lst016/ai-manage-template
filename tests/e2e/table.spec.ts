import { test, expect } from '@playwright/test'

test('dynamic table page loads', async ({ page }) => {
  await page.goto('/aiDynamic')
  await expect(page.locator('table')).toBeVisible({ timeout: 10000 })
})
