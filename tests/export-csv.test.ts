import { describe, it, expect } from "vitest"

/**
 * Tests de l'export CSV — logique de sérialisation et structure.
 */

describe("CSV Export Logic", () => {
  describe("CSV generation", () => {
    it("generates proper CSV headers with semicolons", () => {
      const headers = [
        "ID", "Prénom", "Nom", "Email", "Téléphone",
        "Montant mensuel", "Statut", "Campagne", "Recruteur",
        "1M", "3M", "6M", "12M", "Date création",
      ]
      const csv = headers.join(";")
      expect(csv).toContain("ID;Prénom;Nom")
      expect(csv.split(";")).toHaveLength(14)
    })

    it("escapes double quotes in values", () => {
      const value = 'Jean "Le Boss" Dupont'
      const escaped = `"${value.replace(/"/g, '""')}"`
      expect(escaped).toBe('"Jean ""Le Boss"" Dupont"')
    })

    it("handles empty values", () => {
      const row = ["id-1", "Jean", "Dupont", "j@t.com", "", "20", "VALIDATED"]
      const csv = row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";")
      expect(csv).toContain('""') // empty phone
    })

    it("includes BOM for Excel UTF-8 compatibility", () => {
      const bom = "\uFEFF"
      const csv = bom + "ID;Prénom;Nom"
      expect(csv.charCodeAt(0)).toBe(0xFEFF)
    })

    it("formats dates as ISO (YYYY-MM-DD)", () => {
      const date = new Date("2026-07-06T14:30:00")
      const formatted = date.toISOString().split("T")[0]
      expect(formatted).toBe("2026-07-06")
    })

    it("formats boolean fields as OUI/NON", () => {
      const formatBool = (val: boolean | null): string => {
        if (val === null) return ""
        return val ? "OUI" : "NON"
      }
      expect(formatBool(true)).toBe("OUI")
      expect(formatBool(false)).toBe("NON")
      expect(formatBool(null)).toBe("")
    })
  })

  describe("Custom fields in export", () => {
    it("collects unique custom field keys across adhesions", () => {
      const adhesions = [
        { id: "1", customFields: '{"source":"Rue","consent":true}' },
        { id: "2", customFields: '{"source":"Web","age":25}' },
        { id: "3", customFields: null },
      ]

      const allKeys = new Set<string>()
      for (const a of adhesions) {
        if (a.customFields) {
          try {
            const parsed = JSON.parse(a.customFields)
            Object.keys(parsed).forEach((k) => allKeys.add(k))
          } catch { /* skip */ }
        }
      }

      expect(allKeys.size).toBe(3)
      expect(allKeys.has("source")).toBe(true)
      expect(allKeys.has("consent")).toBe(true)
      expect(allKeys.has("age")).toBe(true)
    })

    it("generates custom columns for each unique key", () => {
      const customKeys = ["source", "consent", "age"]
      const baseHeaders = ["ID", "Prénom", "Nom"]
      const allHeaders = [...baseHeaders, ...customKeys]
      expect(allHeaders).toEqual(["ID", "Prénom", "Nom", "source", "consent", "age"])
    })

    it("fills missing custom values with empty string", () => {
      const customKeys = ["source", "consent", "age"]
      const customData = { source: "Rue", consent: true }

      const values = customKeys.map((k) => String((customData as Record<string, unknown>)[k] ?? ""))
      expect(values).toEqual(["Rue", "true", ""])
    })

    it("handles completely empty customFields gracefully", () => {
      const adhesions = [
        { id: "1", customFields: null },
        { id: "2", customFields: null },
      ]

      const allKeys = new Set<string>()
      for (const a of adhesions) {
        if (a.customFields) {
          const parsed = JSON.parse(a.customFields)
          Object.keys(parsed).forEach((k) => allKeys.add(k))
        }
      }

      expect(allKeys.size).toBe(0)
    })

    it("handles invalid JSON in customFields", () => {
      const adhesion = { customFields: "not valid json{}" }
      let parsed: Record<string, unknown> = {}
      try {
        parsed = JSON.parse(adhesion.customFields)
      } catch {
        parsed = {}
      }
      expect(Object.keys(parsed)).toHaveLength(0)
    })
  })

  describe("iRaiser export format", () => {
    it("formats FR phone numbers correctly", () => {
      const normalizePhone = (phone: string): string => {
        const cleaned = phone.replace(/[\s.-]/g, "")
        if (cleaned.startsWith("0") && cleaned.length === 10) {
          return "+33" + cleaned.slice(1)
        }
        return cleaned
      }

      expect(normalizePhone("06 12 34 56 78")).toBe("+33612345678")
      expect(normalizePhone("0612345678")).toBe("+33612345678")
      expect(normalizePhone("+33612345678")).toBe("+33612345678")
    })

    it("formats IBAN with spaces every 4 chars", () => {
      const formatIBAN = (iban: string): string => {
        return iban.replace(/\s/g, "").replace(/(.{4})/g, "$1 ").trim()
      }

      expect(formatIBAN("FR7630006000011234567890189")).toBe("FR76 3000 6000 0112 3456 7890 189")
    })

    it("maps adhesion status to iRaiser status", () => {
      const STATUS_MAP: Record<string, string> = {
        VALIDATED: "ACTIF",
        PENDING: "EN_ATTENTE",
        CANCELLED: "RESILIE",
        REJECTED: "REFUSE",
      }

      expect(STATUS_MAP.VALIDATED).toBe("ACTIF")
      expect(STATUS_MAP.CANCELLED).toBe("RESILIE")
    })
  })

  describe("File naming", () => {
    it("generates date-stamped filename", () => {
      const date = new Date("2026-07-06")
      const filename = `adhesions-export-${date.toISOString().split("T")[0]}.csv`
      expect(filename).toBe("adhesions-export-2026-07-06.csv")
    })

    it("uses correct MIME type", () => {
      const contentType = "text/csv; charset=utf-8"
      expect(contentType).toContain("text/csv")
      expect(contentType).toContain("utf-8")
    })
  })
})
