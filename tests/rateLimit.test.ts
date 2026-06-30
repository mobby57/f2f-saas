import { describe, it, expect, beforeEach } from "vitest"
import { checkRateLimit, RATE_LIMITS, getClientId } from "@/lib/rateLimit"

describe("Rate Limiting", () => {
  describe("checkRateLimit", () => {
    it("allows first request", () => {
      const result = checkRateLimit("test-first-" + Date.now(), { limit: 5, windowSeconds: 60 })
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(4)
    })

    it("decrements remaining on each call", () => {
      const key = "test-decrement-" + Date.now()
      const config = { limit: 5, windowSeconds: 60 }

      checkRateLimit(key, config) // remaining: 4
      checkRateLimit(key, config) // remaining: 3
      const result = checkRateLimit(key, config) // remaining: 2

      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(2)
    })

    it("blocks when limit is exceeded", () => {
      const key = "test-block-" + Date.now()
      const config = { limit: 3, windowSeconds: 60 }

      checkRateLimit(key, config) // 1
      checkRateLimit(key, config) // 2
      checkRateLimit(key, config) // 3
      const result = checkRateLimit(key, config) // 4 → blocked

      expect(result.allowed).toBe(false)
      expect(result.remaining).toBe(0)
    })

    it("returns resetAt timestamp in the future", () => {
      const key = "test-reset-" + Date.now()
      const result = checkRateLimit(key, { limit: 10, windowSeconds: 30 })

      expect(result.resetAt).toBeGreaterThan(Date.now())
      expect(result.resetAt).toBeLessThanOrEqual(Date.now() + 30_000)
    })

    it("uses default config when not specified", () => {
      const key = "test-default-" + Date.now()
      const result = checkRateLimit(key)

      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(59) // default limit is 60
    })

    it("resets after window expires", async () => {
      const key = "test-expire-" + Date.now()
      const config = { limit: 1, windowSeconds: 1 } // 1 second window

      checkRateLimit(key, config) // 1 → uses the slot
      const blocked = checkRateLimit(key, config) // 2 → blocked
      expect(blocked.allowed).toBe(false)

      // Wait for window to expire
      await new Promise((r) => setTimeout(r, 1100))

      const fresh = checkRateLimit(key, config)
      expect(fresh.allowed).toBe(true)
      expect(fresh.remaining).toBe(0)
    })
  })

  describe("RATE_LIMITS presets", () => {
    it("auth: 10 requests per minute", () => {
      expect(RATE_LIMITS.auth).toEqual({ limit: 10, windowSeconds: 60 })
    })

    it("api: 100 requests per minute", () => {
      expect(RATE_LIMITS.api).toEqual({ limit: 100, windowSeconds: 60 })
    })

    it("export: 5 requests per minute", () => {
      expect(RATE_LIMITS.export).toEqual({ limit: 5, windowSeconds: 60 })
    })

    it("pdf: 10 requests per minute", () => {
      expect(RATE_LIMITS.pdf).toEqual({ limit: 10, windowSeconds: 60 })
    })
  })

  describe("getClientId", () => {
    it("extracts from x-forwarded-for header", () => {
      const req = new Request("http://localhost", {
        headers: { "x-forwarded-for": "1.2.3.4, 5.6.7.8" },
      })
      expect(getClientId(req)).toBe("1.2.3.4")
    })

    it("extracts from x-real-ip header", () => {
      const req = new Request("http://localhost", {
        headers: { "x-real-ip": "10.0.0.1" },
      })
      expect(getClientId(req)).toBe("10.0.0.1")
    })

    it("prefers x-forwarded-for over x-real-ip", () => {
      const req = new Request("http://localhost", {
        headers: {
          "x-forwarded-for": "1.2.3.4",
          "x-real-ip": "10.0.0.1",
        },
      })
      expect(getClientId(req)).toBe("1.2.3.4")
    })

    it("returns 'unknown' when no headers present", () => {
      const req = new Request("http://localhost")
      expect(getClientId(req)).toBe("unknown")
    })
  })
})
