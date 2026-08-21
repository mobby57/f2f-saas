import { describe, expect, it } from "vitest"
import { maskIban, sha256 } from "@/lib/adhesion-evidence"

describe("adhesion evidence", () => {
  it("creates a stable SHA-256 fingerprint", () => {
    expect(sha256("signature")).toBe(sha256("signature"))
    expect(sha256("signature")).not.toBe(sha256("another signature"))
    expect(sha256("signature")).toHaveLength(64)
  })

  it("masks the donor IBAN in copies", () => {
    expect(maskIban("FR7630006000011234567890189")).toBe("FR76 •••• •••• 0189")
  })
})
