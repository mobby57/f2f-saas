import { describe, expect, it } from "vitest"
import { hasValidCronSecret, hasValidWebhookSecret } from "@/lib/webhook-auth"

describe("hasValidWebhookSecret", () => {
  it("accepts an exact configured secret", () => {
    expect(hasValidWebhookSecret("expected-secret", "expected-secret")).toBe(true)
  })

  describe("hasValidCronSecret", () => {
    it("accepts a matching x-cron-secret or Bearer authorization header", () => {
      const originalSecret = process.env.CRON_SECRET
      process.env.CRON_SECRET = "cron-secret"

      expect(
        hasValidCronSecret(
          new Request("https://example.test", {
            headers: { "x-cron-secret": "cron-secret" },
          })
        )
      ).toBe(true)
      expect(
        hasValidCronSecret(
          new Request("https://example.test", {
            headers: { authorization: "Bearer cron-secret" },
          })
        )
      ).toBe(true)

      process.env.CRON_SECRET = originalSecret
    })

    it("rejects requests without a matching cron secret", () => {
      const originalSecret = process.env.CRON_SECRET
      process.env.CRON_SECRET = "cron-secret"

      expect(hasValidCronSecret(new Request("https://example.test"))).toBe(false)
      expect(
        hasValidCronSecret(
          new Request("https://example.test", {
            headers: { authorization: "Bearer wrong-secret" },
          })
        )
      ).toBe(false)

      process.env.CRON_SECRET = originalSecret
    })
  })

  it("rejects missing, mismatched, and differently sized secrets", () => {
    expect(hasValidWebhookSecret(null, "expected-secret")).toBe(false)
    expect(hasValidWebhookSecret("unexpected-secret", "expected-secret")).toBe(false)
    expect(hasValidWebhookSecret("short", "expected-secret")).toBe(false)
    expect(hasValidWebhookSecret("expected-secret", undefined)).toBe(false)
  })
})
