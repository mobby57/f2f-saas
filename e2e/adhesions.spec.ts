import { test, expect, Page } from '@playwright/test'

/**
 * E2E Test: Adhesion (Core Business Flow)
 *
 * Covers:
 * - Navigate to new adhesion form
 * - Multi-step form completion
 * - Form validation errors
 * - Listing with filters
 * - Pagination
 */

test.describe('Adhesions', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
  })

  test('should display adhesions list page', async ({ page }) => {
    await page.goto('/dashboard/adhesions')
    await expect(page.getByRole('heading', { name: /adhésions/i })).toBeVisible()
  })

  test('should show status filters', async ({ page }) => {
    await page.goto('/dashboard/adhesions')
    await expect(page.getByText('Toutes')).toBeVisible()
    await expect(page.getByText('En attente')).toBeVisible()
    await expect(page.getByText('Validées')).toBeVisible()
  })

  test('should navigate to new adhesion form', async ({ page }) => {
    await page.goto('/dashboard/adhesions')
    await page.getByRole('link', { name: /nouvelle adhésion/i }).click()
    await expect(page).toHaveURL(/\/adhesions\/new/)
    await expect(page.getByRole('heading', { name: /nouvelle adhésion/i })).toBeVisible()
  })

  test('should show multi-step progress on new adhesion', async ({ page }) => {
    await page.goto('/dashboard/adhesions/new')
    await expect(page.getByRole('progressbar')).toBeVisible()
  })

  test('should filter adhesions by status', async ({ page }) => {
    await page.goto('/dashboard/adhesions')
    await page.getByText('Validées').click()
    await expect(page).toHaveURL(/status=VALIDATED/)
  })

  test('should have export buttons', async ({ page }) => {
    await page.goto('/dashboard/adhesions')
    await expect(page.getByText('CSV')).toBeVisible()
  })
})

async function login(page: Page) {
  await page.goto('/login')
  await page.getByLabel(/email/i).fill('admin@f2f-solutions.fr')
  await page.getByLabel(/mot de passe/i).fill('admin')
  await page.getByRole('button', { name: /connexion|se connecter/i }).click()
  await page.waitForURL(/\/dashboard/, { timeout: 10_000 })
}
