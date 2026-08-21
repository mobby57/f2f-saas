import { describe, it, expect } from "vitest"
import { checkRateLimit, RATE_LIMITS, getClientId, isRedisAvailable, checkRateLimitAsync } from "@/lib/rateLimit"

describe("Rate Limiter (enhanced)", () => {
  describe("checkRateLimit (sync/memory)", () => {
    it("allows first request", () => {
      const key = `test-rl-first-${Date.now()}`
      const result = checkRateLimit(key, { limit: 5, windowSeconds: 60 })
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(4)
    })

    it("tracks remaining correctly", () => {
      const key = `test-rl-track-${Date.now()}`
      const config = { limit: 3, windowSeconds: 60 }

      const r1 = checkRateLimit(key, config)
      expect(r1.remaining).toBe(2)

      const r2 = checkRateLimit(key, config)
      expect(r2.remaining).toBe(1)

      const r3 = checkRateLimit(key, config)
      expect(r3.remaining).toBe(0)
    })

    it("blocks when limit exceeded", () => {
      const key = `test-rl-block-${Date.now()}`
      const config = { limit: 2, windowSeconds: 60 }

      checkRateLimit(key, config)
      checkRateLimit(key, config)
      const blocked = checkRateLimit(key, config)

      expect(blocked.allowed).toBe(false)
      expect(blocked.remaining).toBe(0)
    })

    it("provides resetAt timestamp", () => {
      const key = `test-rl-reset-${Date.now()}`
      const result = checkRateLimit(key, { limit: 10, windowSeconds: 30 })
      
      expect(result.resetAt).toBeGreaterThan(Date.now())
      expect(result.resetAt).toBeLessThanOrEqual(Date.now() + 30_000 + 100)
    })

    it("uses default config when none provided", () => {
      const key = `test-rl-default-${Date.now()}`
      const result = checkRateLimit(key)
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(59) // default limit 60
    })
  })

  describe("checkRateLimitAsync", () => {
    it("returns same result as sync in non-redis mode", async () => {
      const key = `test-rl-async-${Date.now()}`
      const config = { limit: 5, windowSeconds: 60 }

      const result = await checkRateLimitAsync(key, config)
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(4)
    })
  })

  describe("RATE_LIMITS presets", () => {
    it("has auth preset (10/min)", () => {
      expect(RATE_LIMITS.auth.limit).toBe(10)
      expect(RATE_LIMITS.auth.windowSeconds).toBe(60)
    })

    it("has api preset (100/min)", () => {
      expect(RATE_LIMITS.api.limit).toBe(100)
      expect(RATE_LIMITS.api.windowSeconds).toBe(60)
    })

    it("has export preset (5/min)", () => {
      expect(RATE_LIMITS.export.limit).toBe(5)
      expect(RATE_LIMITS.export.windowSeconds).toBe(60)
    })

    it("has pdf preset (10/min)", () => {
      expect(RATE_LIMITS.pdf.limit).toBe(10)
      expect(RATE_LIMITS.pdf.windowSeconds).toBe(60)
    })

    it("all presets have positive limits", () => {
      for (const [name, config] of Object.entries(RATE_LIMITS)) {
        expect(config.limit, `${name}.limit`).toBeGreaterThan(0)
        expect(config.windowSeconds, `${name}.windowSeconds`).toBeGreaterThan(0)
      }
    })
  })

  describe("getClientId", () => {
    it("extracts IP from x-forwarded-for", () => {
      const request = new Request("http://localhost/api", {
        headers: { "x-forwarded-for": "203.0.113.50, 70.41.3.18" },
      })
      expect(getClientId(request)).toBe("203.0.113.50")
    })

    it("falls back to x-real-ip", () => {
      const request = new Request("http://localhost/api", {
        headers: { "x-real-ip": "192.168.1.100" },
      })
      expect(getClientId(request)).toBe("192.168.1.100")
    })

    it("returns unknown when no headers", () => {
      const request = new Request("http://localhost/api")
      expect(getClientId(request)).toBe("unknown")
    })

    it("trims whitespace from forwarded-for", () => {
      const request = new Request("http://localhost/api", {
        headers: { "x-forwarded-for": "  10.0.0.1 , 10.0.0.2" },
      })
      expect(getClientId(request)).toBe("10.0.0.1")
    })
  })

  describe("isRedisAvailable", () => {
    it("returns false in test environment (no Redis configured)", () => {
      expect(isRedisAvailable()).toBe(false)
    })
  })
})
