import { test, expect, Page } from '@playwright/test'

/**
 * E2E Test: Authentication Flow
 * 
 * Covers:
 * - Login with valid credentials
 * - Redirect based on role
 * - Protected page access without auth
 * - Logout
 */

const ADMIN_CREDENTIALS = {
  email: 'admin@f2f-solutions.fr',
  password: 'admin',
}

test.describe('Authentication', () => {
  test('should show login page for unauthenticated users', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/login/)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })

  test('should login as admin and redirect to dashboard', async ({ page }) => {
    await login(page, ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password)
    await expect(page).toHaveURL(/\/dashboard/)
    await expect(page.getByText('Tableau de bord')).toBeVisible()
  })

  test('should reject invalid credentials', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel(/email/i).fill('wrong@example.com')
    await page.getByLabel(/mot de passe/i).fill('wrongpassword')
    await page.getByRole('button', { name: /connexion|se connecter/i }).click()

    // Should stay on login page with error
    await expect(page).toHaveURL(/\/login/)
    await expect(page.getByRole('alert')).toBeVisible()
  })

  test('should protect API routes without auth', async ({ request }) => {
    const response = await request.get('/api/adhesions')
    expect(response.status()).toBe(401)
  })
})

async function login(page: Page, email: string, password: string) {
  await page.goto('/login')
  await page.getByLabel(/email/i).fill(email)
  await page.getByLabel(/mot de passe/i).fill(password)
  await page.getByRole('button', { name: /connexion|se connecter/i }).click()
  await page.waitForURL(/\/dashboard/, { timeout: 10_000 })
}
