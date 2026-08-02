import { test, expect, Page } from '@playwright/test'

/**
 * E2E Test: Orchestrator (Differentiator Feature)
 *
 * Covers:
 * - Dashboard with KPIs and pipeline
 * - Contracts listing
 * - Contract detail with matching
 * - Partners network view
 * - Applications management
 */

test.describe('Orchestrator', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
  })

  test('should display orchestrator dashboard with pipeline', async ({ page }) => {
    await page.goto('/dashboard/orchestrator')
    await expect(page.getByRole('heading', { name: /orchestrateur/i })).toBeVisible()
    // Pipeline should be present
    await expect(page.getByText('Pipeline contrats')).toBeVisible()
    await expect(page.getByText('Brouillon')).toBeVisible()
    await expect(page.getByText('En cours')).toBeVisible()
  })

  test('should display KPIs on orchestrator dashboard', async ({ page }) => {
    await page.goto('/dashboard/orchestrator')
    await expect(page.getByText('Contrats actifs')).toBeVisible()
    await expect(page.getByText('Volume cible')).toBeVisible()
    await expect(page.getByText('Marge MS')).toBeVisible()
  })

  test('should navigate to contracts list', async ({ page }) => {
    await page.goto('/dashboard/orchestrator/contracts')
    await expect(page.getByRole('heading', { name: /contrats/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /nouveau contrat/i })).toBeVisible()
  })

  test('should navigate to new contract form', async ({ page }) => {
    await page.goto('/dashboard/orchestrator/contracts/new')
    await expect(page.getByRole('heading', { name: /nouveau dossier/i })).toBeVisible()
    // Form sections should exist
    await expect(page.getByText('Partie cocontractante')).toBeVisible()
    await expect(page.getByText('Périmètre de la mission')).toBeVisible()
    await expect(page.getByText('Conditions financières')).toBeVisible()
  })

  test('should display partners network', async ({ page }) => {
    await page.goto('/dashboard/orchestrator/partners')
    await expect(page.getByRole('heading', { name: /réseau partenaires/i })).toBeVisible()
  })

  test('should display applications page', async ({ page }) => {
    await page.goto('/dashboard/orchestrator/applications')
    await expect(page.getByRole('heading', { name: /candidatures/i })).toBeVisible()
  })

  test('should display portfolio page', async ({ page }) => {
    await page.goto('/dashboard/orchestrator/portfolio')
    await expect(page.getByRole('heading', { name: /portefeuille/i })).toBeVisible()
  })
})

async function login(page: Page) {
  await page.goto('/login')
  await page.getByLabel(/email/i).fill('admin@f2f-solutions.fr')
  await page.getByLabel(/mot de passe/i).fill('admin')
  await page.getByRole('button', { name: /connexion|se connecter/i }).click()
  await page.waitForURL(/\/dashboard/, { timeout: 10_000 })
}
