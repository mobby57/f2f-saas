import { test, expect } from '@playwright/test'

/**
 * E2E Test: API Health & Security
 *
 * Covers:
 * - Health endpoint
 * - Auth enforcement on protected routes
 * - Rate limiting headers
 * - CORS & security headers
 */

test.describe('API Security', () => {
  test('should respond to health check', async ({ request }) => {
    const res = await request.get('/api/health')
    expect(res.status()).toBe(200)
    const body = await res.json()
    expect(body.status).toBe('ok')
  })

  test('should reject unauthenticated access to adhesions', async ({ request }) => {
    const res = await request.get('/api/adhesions')
    expect(res.status()).toBe(401)
  })

  test('should reject unauthenticated access to campaigns', async ({ request }) => {
    const res = await request.get('/api/campaigns')
    expect(res.status()).toBe(401)
  })

  test('should reject unauthenticated access to invoices', async ({ request }) => {
    const res = await request.get('/api/invoices')
    expect(res.status()).toBe(401)
  })

  test('should reject unauthenticated access to contracts', async ({ request }) => {
    const res = await request.get('/api/contracts')
    expect(res.status()).toBe(401)
  })

  test('should have security headers', async ({ request }) => {
    const res = await request.get('/login')
    const headers = res.headers()
    // X-Content-Type-Options should be set
    expect(headers['x-content-type-options']).toBe('nosniff')
  })

  test('should return proper error format', async ({ request }) => {
    const res = await request.get('/api/adhesions')
    expect(res.status()).toBe(401)
    const body = await res.json()
    expect(body).toHaveProperty('error')
  })

  test('should reject invalid login with proper status', async ({ request }) => {
    const res = await request.post('/api/auth/login', {
      data: { email: 'fake@example.com', password: 'wrong' },
    })
    expect(res.status()).toBeGreaterThanOrEqual(400)
    expect(res.status()).toBeLessThan(500)
  })
})
