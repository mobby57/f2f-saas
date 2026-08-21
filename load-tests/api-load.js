/**
 * k6 Load Test — F2F Manager API
 * 
 * Prerequisites:
 *   - Install k6: https://k6.io/docs/get-started/installation/
 *   - Server running on BASE_URL
 *   - Valid admin credentials
 * 
 * Run:
 *   k6 run load-tests/api-load.js
 *   k6 run --vus 50 --duration 60s load-tests/api-load.js
 * 
 * Scenarios:
 *   1. Login + Dashboard (authenticated user flow)
 *   2. API reads (adhesions, campaigns, quality)
 *   3. Health check (monitoring baseline)
 */

import http from 'k6/http'
import { check, sleep, group } from 'k6'
import { Rate, Trend } from 'k6/metrics'

// ─── CONFIG ─────────────────────────────────────────────────────────────────

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000'
const ADMIN_EMAIL = __ENV.ADMIN_EMAIL || 'admin@f2f-solutions.fr'
const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || 'admin'

// ─── CUSTOM METRICS ─────────────────────────────────────────────────────────

const errorRate = new Rate('errors')
const loginDuration = new Trend('login_duration')
const apiDuration = new Trend('api_duration')

// ─── SCENARIOS ──────────────────────────────────────────────────────────────

export const options = {
  scenarios: {
    // Smoke test: 1 user, verify everything works
    smoke: {
      executor: 'constant-vus',
      vus: 1,
      duration: '10s',
      exec: 'smokeTest',
    },
    // Load test: ramp up to 20 concurrent users
    load: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '10s', target: 5 },
        { duration: '30s', target: 20 },
        { duration: '10s', target: 20 },
        { duration: '10s', target: 0 },
      ],
      exec: 'loadTest',
      startTime: '15s', // Start after smoke
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<2000'], // 95% of requests under 2s
    errors: ['rate<0.05'],             // Error rate under 5%
    login_duration: ['p(95)<3000'],    // Login under 3s
    api_duration: ['p(95)<1000'],      // API calls under 1s
  },
}

// ─── HELPERS ────────────────────────────────────────────────────────────────

function login() {
  const start = Date.now()
  const res = http.post(`${BASE_URL}/api/auth/login`, JSON.stringify({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  }), {
    headers: { 'Content-Type': 'application/json' },
  })

  loginDuration.add(Date.now() - start)

  const success = check(res, {
    'login status 200': (r) => r.status === 200,
    'login has token': (r) => r.cookies && Object.keys(r.cookies).length > 0,
  })

  errorRate.add(!success)
  return res.cookies
}

function apiGet(path, cookies) {
  const start = Date.now()
  const res = http.get(`${BASE_URL}${path}`, {
    cookies: cookies,
  })

  apiDuration.add(Date.now() - start)

  const success = check(res, {
    [`${path} status 200`]: (r) => r.status === 200,
  })

  errorRate.add(!success)
  return res
}

// ─── SMOKE TEST ─────────────────────────────────────────────────────────────

export function smokeTest() {
  group('Health Check', () => {
    const res = http.get(`${BASE_URL}/api/health`)
    check(res, {
      'health status 200': (r) => r.status === 200,
      'health status ok': (r) => JSON.parse(r.body).status === 'healthy',
    })
  })

  group('Login', () => {
    login()
  })

  sleep(1)
}

// ─── LOAD TEST ──────────────────────────────────────────────────────────────

export function loadTest() {
  const cookies = login()

  group('Dashboard APIs', () => {
    apiGet('/api/adhesions', cookies)
    sleep(0.5)

    apiGet('/api/campaigns', cookies)
    sleep(0.5)

    apiGet('/api/health', cookies)
    sleep(0.3)
  })

  group('Quality & Billing', () => {
    apiGet('/api/quality', cookies)
    sleep(0.5)

    apiGet('/api/invoices', cookies)
    sleep(0.5)
  })

  sleep(1)
}
