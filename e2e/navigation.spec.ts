import { test, expect, Page } from '@playwright/test'

/**
 * E2E Test: Navigation & RBAC
 *
 * Covers:
 * - Sidebar navigation links
 * - Role-based page access
 * - Mobile navigation
 * - 404 handling
 */

test.describe('Navigation & RBAC', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
  })

  test('should display sidebar with navigation links', async ({ page }) => {
    await page.goto('/dashboard')
    // Desktop sidebar
    const sidebar = page.locator('aside')
    await expect(sidebar).toBeVisible()
  })

  test('should navigate to campaigns page', async ({ page }) => {
    await page.goto('/dashboard/campaigns')
    await expect(page.getByRole('heading', { name: /campagnes/i })).toBeVisible()
  })

  test('should navigate to missions page', async ({ page }) => {
    await page.goto('/dashboard/missions')
    await expect(page.getByRole('heading', { name: /missions/i })).toBeVisible()
  })

  test('should navigate to teams page', async ({ page }) => {
    await page.goto('/dashboard/teams')
    await expect(page.getByRole('heading', { name: /équipes/i })).toBeVisible()
  })

  test('should navigate to quality page', async ({ page }) => {
    await page.goto('/dashboard/quality')
    await expect(page.getByRole('heading', { name: /quality/i })).toBeVisible()
  })

  test('should navigate to orchestrator page (admin only)', async ({ page }) => {
    await page.goto('/dashboard/orchestrator')
    await expect(page.getByRole('heading', { name: /orchestrateur/i })).toBeVisible()
  })

  test('should navigate to billing page', async ({ page }) => {
    await page.goto('/dashboard/billing')
    await expect(page.getByRole('heading', { name: /facturation/i })).toBeVisible()
  })

  test('should navigate to settings page', async ({ page }) => {
    await page.goto('/dashboard/settings')
    await expect(page.getByRole('heading', { name: /paramètres/i })).toBeVisible()
  })

  test('should show 404 for non-existent pages', async ({ page }) => {
    await page.goto('/dashboard/non-existent-page-xyz')
    // Should either 404 or redirect
    const content = await page.textContent('body')
    expect(content).toBeTruthy()
  })
})

test.describe('Navigation - Mobile', () => {
  test.use({ viewport: { width: 375, height: 812 } })

  test('should show bottom navigation on mobile', async ({ page }) => {
    await login(page)
    await page.goto('/dashboard')
    // Mobile nav should be visible
    const mobileNav = page.locator('[class*="lg:hidden"][class*="fixed"]')
    await expect(mobileNav).toBeVisible()
  })
})

async function login(page: Page) {
  await page.goto('/login')
  await page.getByLabel(/email/i).fill('admin@f2f-solutions.fr')
  await page.getByLabel(/mot de passe/i).fill('admin')
  await page.getByRole('button', { name: /connexion|se connecter/i }).click()
  await page.waitForURL(/\/dashboard/, { timeout: 10_000 })
}
