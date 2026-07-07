import { describe, it, expect } from "vitest"
import { createTeamSchema, updateTeamSchema } from "../src/lib/validations"

describe("Team capacity validation", () => {
  describe("createTeamSchema", () => {
    it("accepts valid team with positive capacity", () => {
      const result = createTeamSchema.safeParse({
        name: "Équipe Paris",
        organizationId: "org_123",
        capacity: 10,
      })
      expect(result.success).toBe(true)
    })

    it("accepts capacity of 1 (minimum)", () => {
      const result = createTeamSchema.safeParse({
        name: "Solo team",
        organizationId: "org_123",
        capacity: 1,
      })
      expect(result.success).toBe(true)
    })

    it("accepts large capacity", () => {
      const result = createTeamSchema.safeParse({
        name: "Grande équipe",
        organizationId: "org_123",
        capacity: 100,
      })
      expect(result.success).toBe(true)
    })

    it("rejects capacity of 0", () => {
      const result = createTeamSchema.safeParse({
        name: "Bad team",
        organizationId: "org_123",
        capacity: 0,
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("positif")
      }
    })

    it("rejects negative capacity", () => {
      const result = createTeamSchema.safeParse({
        name: "Bad team",
        organizationId: "org_123",
        capacity: -5,
      })
      expect(result.success).toBe(false)
    })

    it("rejects decimal capacity", () => {
      const result = createTeamSchema.safeParse({
        name: "Bad team",
        organizationId: "org_123",
        capacity: 3.5,
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("entier")
      }
    })

    it("rejects non-numeric capacity", () => {
      const result = createTeamSchema.safeParse({
        name: "Bad team",
        organizationId: "org_123",
        capacity: "abc",
      })
      expect(result.success).toBe(false)
    })

    it("rejects missing name", () => {
      const result = createTeamSchema.safeParse({
        name: "",
        organizationId: "org_123",
        capacity: 10,
      })
      expect(result.success).toBe(false)
    })

    it("rejects missing organizationId", () => {
      const result = createTeamSchema.safeParse({
        name: "Équipe",
        organizationId: "",
        capacity: 10,
      })
      expect(result.success).toBe(false)
    })

    it("accepts optional memberIds", () => {
      const result = createTeamSchema.safeParse({
        name: "Équipe Paris",
        organizationId: "org_123",
        capacity: 5,
        memberIds: ["user_1", "user_2"],
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.memberIds).toEqual(["user_1", "user_2"])
      }
    })
  })

  describe("updateTeamSchema", () => {
    it("accepts partial update with only capacity", () => {
      const result = updateTeamSchema.safeParse({ capacity: 15 })
      expect(result.success).toBe(true)
    })

    it("accepts partial update with only name", () => {
      const result = updateTeamSchema.safeParse({ name: "Nouveau nom" })
      expect(result.success).toBe(true)
    })

    it("rejects invalid capacity on partial update", () => {
      const result = updateTeamSchema.safeParse({ capacity: 0 })
      expect(result.success).toBe(false)
    })

    it("accepts empty object (no changes)", () => {
      const result = updateTeamSchema.safeParse({})
      expect(result.success).toBe(true)
    })
  })
})
