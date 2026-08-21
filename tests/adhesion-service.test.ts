import { describe, it, expect } from "vitest"
import { validate, createAdhesionSchema } from "@/lib/validations"

/**
 * Reproduit la logique validateIBAN localement pour test
 * (la fonction n'est pas exportée du service)
 */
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

describe("Adhesion Service", () => {
  describe("validateIBAN", () => {
    it("accepts valid FR IBAN", () => {
      const result = validateIBAN("FR76 3000 6000 0112 3456 7890 189")
      expect(result.valid).toBe(true)
      expect(result.formatted).toBe("FR7630006000011234567890189")
    })

    it("accepts valid DE IBAN", () => {
      const result = validateIBAN("DE89 3704 0044 0532 0130 00")
      expect(result.valid).toBe(true)
      expect(result.formatted).toBe("DE89370400440532013000")
    })

    it("accepts valid BE IBAN", () => {
      const result = validateIBAN("BE68 5390 0754 7034")
      expect(result.valid).toBe(true)
    })

    it("rejects IBAN too short", () => {
      const result = validateIBAN("FR76 3000")
      expect(result.valid).toBe(false)
      expect(result.error).toContain("Longueur")
    })

    it("rejects IBAN too long (>34)", () => {
      const result = validateIBAN("FR76" + "0".repeat(35))
      expect(result.valid).toBe(false)
      expect(result.error).toContain("Longueur")
    })

    it("rejects IBAN with invalid format (no country code)", () => {
      const result = validateIBAN("123456789012345678")
      expect(result.valid).toBe(false)
      expect(result.error).toContain("Format")
    })

    it("rejects IBAN with special characters", () => {
      const result = validateIBAN("FR76-3000-6000-0112-3456")
      expect(result.valid).toBe(false)
    })

    it("handles lowercase input (normalizes to uppercase)", () => {
      const result = validateIBAN("fr76 3000 6000 0112 3456 7890 189")
      expect(result.valid).toBe(true)
      expect(result.formatted).toBe("FR7630006000011234567890189")
    })

    it("strips spaces from input", () => {
      const result = validateIBAN("  FR76 3000 6000 0112 3456 7890 189  ")
      expect(result.valid).toBe(true)
      expect(result.formatted).not.toContain(" ")
    })

    it("rejects empty string", () => {
      const result = validateIBAN("")
      expect(result.valid).toBe(false)
    })
  })

  describe("createAdhesionSchema validation", () => {
    const validAdhesion = {
      campaignId: "camp-123",
      donorFirstName: "Jean",
      donorLastName: "Dupont",
      donorEmail: "jean@test.com",
      iban: "FR7630006000011234567890189",
      monthlyAmount: 20,
      signature: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==",
    }

    it("accepts valid adhesion without recruiterId", () => {
      const result = validate(createAdhesionSchema, validAdhesion)
      expect(result.success).toBe(true)
    })

    it("accepts valid adhesion with recruiterId", () => {
      const result = validate(createAdhesionSchema, {
        ...validAdhesion,
        recruiterId: "user-456",
      })
      expect(result.success).toBe(true)
    })

    it("accepts valid adhesion with customFields", () => {
      const result = validate(createAdhesionSchema, {
        ...validAdhesion,
        customFields: JSON.stringify({ source: "Rue", consent: true }),
      })
      expect(result.success).toBe(true)
    })

    it("rejects missing campaignId", () => {
      const { campaignId, ...without } = validAdhesion
      const result = validate(createAdhesionSchema, without)
      expect(result.success).toBe(false)
    })

    it("rejects missing donorEmail", () => {
      const { donorEmail, ...without } = validAdhesion
      const result = validate(createAdhesionSchema, without)
      expect(result.success).toBe(false)
    })

    it("rejects invalid email format", () => {
      const result = validate(createAdhesionSchema, {
        ...validAdhesion,
        donorEmail: "not-an-email",
      })
      expect(result.success).toBe(false)
    })

    it("rejects firstName too short", () => {
      const result = validate(createAdhesionSchema, {
        ...validAdhesion,
        donorFirstName: "J",
      })
      expect(result.success).toBe(false)
    })

    it("rejects IBAN too short", () => {
      const result = validate(createAdhesionSchema, {
        ...validAdhesion,
        iban: "FR76",
      })
      expect(result.success).toBe(false)
    })

    it("rejects negative monthlyAmount", () => {
      const result = validate(createAdhesionSchema, {
        ...validAdhesion,
        monthlyAmount: -10,
      })
      expect(result.success).toBe(false)
    })

    it("rejects monthlyAmount below minimum (5€)", () => {
      const result = validate(createAdhesionSchema, {
        ...validAdhesion,
        monthlyAmount: 3,
      })
      expect(result.success).toBe(false)
    })

    it("accepts optional donorPhone", () => {
      const result = validate(createAdhesionSchema, {
        ...validAdhesion,
        donorPhone: "0612345678",
      })
      expect(result.success).toBe(true)
    })

    it("accepts optional donorAddress", () => {
      const result = validate(createAdhesionSchema, {
        ...validAdhesion,
        donorAddress: "42 rue de la Paix, 75002 Paris",
      })
      expect(result.success).toBe(true)
    })
  })
})
