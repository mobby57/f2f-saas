import { describe, it, expect } from "vitest"
import { createMissionSchema, updateMissionSchema } from "../src/lib/validations"

describe("Mission capacity validation", () => {
  describe("createMissionSchema", () => {
    it("accepts valid mission with positive capacity", () => {
      const result = createMissionSchema.safeParse({
        date: "2026-07-15",
        location: "Centre commercial Les Halles",
        teamId: "team_123",
        campaignId: "campaign_456",
        capacity: 8,
      })
      expect(result.success).toBe(true)
    })

    it("accepts capacity of 1 (minimum)", () => {
      const result = createMissionSchema.safeParse({
        date: "2026-07-15",
        location: "Place de la République",
        teamId: "team_123",
        campaignId: "campaign_456",
        capacity: 1,
      })
      expect(result.success).toBe(true)
    })

    it("accepts large capacity", () => {
      const result = createMissionSchema.safeParse({
        date: "2026-07-15",
        location: "Forum des Halles",
        teamId: "team_123",
        campaignId: "campaign_456",
        capacity: 50,
      })
      expect(result.success).toBe(true)
    })

    it("rejects capacity of 0", () => {
      const result = createMissionSchema.safeParse({
        date: "2026-07-15",
        location: "Place de la Bastille",
        teamId: "team_123",
        campaignId: "campaign_456",
        capacity: 0,
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("positif")
      }
    })

    it("rejects negative capacity", () => {
      const result = createMissionSchema.safeParse({
        date: "2026-07-15",
        location: "Gare du Nord",
        teamId: "team_123",
        campaignId: "campaign_456",
        capacity: -3,
      })
      expect(result.success).toBe(false)
    })

    it("rejects decimal capacity", () => {
      const result = createMissionSchema.safeParse({
        date: "2026-07-15",
        location: "Gare de Lyon",
        teamId: "team_123",
        campaignId: "campaign_456",
        capacity: 4.5,
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("entier")
      }
    })

    it("rejects missing date", () => {
      const result = createMissionSchema.safeParse({
        date: "",
        location: "Place de la République",
        teamId: "team_123",
        campaignId: "campaign_456",
        capacity: 8,
      })
      expect(result.success).toBe(false)
    })

    it("rejects missing location", () => {
      const result = createMissionSchema.safeParse({
        date: "2026-07-15",
        location: "",
        teamId: "team_123",
        campaignId: "campaign_456",
        capacity: 8,
      })
      expect(result.success).toBe(false)
    })

    it("rejects missing teamId", () => {
      const result = createMissionSchema.safeParse({
        date: "2026-07-15",
        location: "Place de la République",
        teamId: "",
        campaignId: "campaign_456",
        capacity: 8,
      })
      expect(result.success).toBe(false)
    })

    it("rejects missing campaignId", () => {
      const result = createMissionSchema.safeParse({
        date: "2026-07-15",
        location: "Place de la République",
        teamId: "team_123",
        campaignId: "",
        capacity: 8,
      })
      expect(result.success).toBe(false)
    })
  })

  describe("updateMissionSchema", () => {
    it("accepts partial update with only capacity", () => {
      const result = updateMissionSchema.safeParse({ capacity: 12 })
      expect(result.success).toBe(true)
    })

    it("accepts partial update with only location", () => {
      const result = updateMissionSchema.safeParse({ location: "Nouveau lieu" })
      expect(result.success).toBe(true)
    })

    it("rejects invalid capacity on partial update", () => {
      const result = updateMissionSchema.safeParse({ capacity: 0 })
      expect(result.success).toBe(false)
    })

    it("rejects negative capacity on partial update", () => {
      const result = updateMissionSchema.safeParse({ capacity: -1 })
      expect(result.success).toBe(false)
    })

    it("accepts empty object (no changes)", () => {
      const result = updateMissionSchema.safeParse({})
      expect(result.success).toBe(true)
    })
  })
})
