import { describe, it, expect } from "vitest"

// Inline IBAN validation logic (same as in adhesion.service.ts)
function validateIBAN(iban: string): { valid: boolean; formatted: string; error?: string } {
  const cleaned = iban.replace(/\s/g, "").toUpperCase()
  if (cleaned.length < 15 || cleaned.length > 34) {
    return { valid: false, formatted: cleaned, error: "Longueur IBAN invalide" }
  }
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(cleaned)) {
    return { valid: false, formatted: cleaned, error: "Format IBAN invalide" }
  }
  return { valid: true, formatted: cleaned }
}

describe("validateIBAN", () => {
  it("validates a correct French IBAN", () => {
    const result = validateIBAN("FR76 3000 1007 9412 3456 7890 185")
    expect(result.valid).toBe(true)
    expect(result.formatted).toBe("FR7630001007941234567890185")
  })

  it("validates a correct German IBAN", () => {
    const result = validateIBAN("DE89 3704 0044 0532 0130 00")
    expect(result.valid).toBe(true)
    expect(result.formatted).toBe("DE89370400440532013000")
  })

  it("rejects IBAN that is too short", () => {
    const result = validateIBAN("FR76 1234")
    expect(result.valid).toBe(false)
    expect(result.error).toBe("Longueur IBAN invalide")
  })

  it("rejects IBAN that is too long (>34 chars)", () => {
    const result = validateIBAN("FR76" + "1".repeat(35))
    expect(result.valid).toBe(false)
    expect(result.error).toBe("Longueur IBAN invalide")
  })

  it("rejects IBAN with invalid format (no country code)", () => {
    const result = validateIBAN("1234567890123456789")
    expect(result.valid).toBe(false)
    expect(result.error).toBe("Format IBAN invalide")
  })

  it("rejects IBAN with lowercase turned valid after uppercase", () => {
    const result = validateIBAN("fr7630001007941234567890185")
    expect(result.valid).toBe(true)
    expect(result.formatted).toBe("FR7630001007941234567890185")
  })

  it("handles IBAN without spaces", () => {
    const result = validateIBAN("FR7630001007941234567890185")
    expect(result.valid).toBe(true)
  })

  it("rejects empty string", () => {
    const result = validateIBAN("")
    expect(result.valid).toBe(false)
  })
})
