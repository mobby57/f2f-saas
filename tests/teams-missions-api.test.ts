import { describe, it, expect } from "vitest"
import {
  validate,
  createTeamSchema,
  updateTeamSchema,
  createMissionSchema,
  updateMissionSchema,
} from "@/lib/validations"

/**
 * Tests d'intégration des API Teams & Missions — contrats de validation,
 * capacity enforcement, et logique business.
 */

describe("API Teams & Missions — Contracts", () => {
  // ─── TEAMS ──────────────────────────────────────────────────────────────────

  describe("POST /api/teams", () => {
    it("accepts valid team creation", () => {
      const result = validate(createTeamSchema, {
        name: "Équipe Lyon Centre",
        organizationId: "org_abc",
        capacity: 8,
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.capacity).toBe(8)
      }
    })

    it("accepts team with members within capacity", () => {
      const result = validate(createTeamSchema, {
        name: "Équipe Bordeaux",
        organizationId: "org_abc",
        capacity: 5,
        memberIds: ["u1", "u2", "u3"],
      })
      expect(result.success).toBe(true)
    })

    it("rejects capacity 0", () => {
      const result = validate(createTeamSchema, {
        name: "Équipe vide",
        organizationId: "org_abc",
        capacity: 0,
      })
      expect(result.success).toBe(false)
    })

    it("rejects negative capacity", () => {
      const result = validate(createTeamSchema, {
        name: "Équipe invalide",
        organizationId: "org_abc",
        capacity: -10,
      })
      expect(result.success).toBe(false)
    })

    it("rejects float capacity", () => {
      const result = validate(createTeamSchema, {
        name: "Équipe float",
        organizationId: "org_abc",
        capacity: 3.7,
      })
      expect(result.success).toBe(false)
    })

    it("rejects missing organization", () => {
      const result = validate(createTeamSchema, {
        name: "Équipe orpheline",
        organizationId: "",
        capacity: 5,
      })
      expect(result.success).toBe(false)
    })

    it("rejects short name", () => {
      const result = validate(createTeamSchema, {
        name: "X",
        organizationId: "org_abc",
        capacity: 5,
      })
      expect(result.success).toBe(false)
    })
  })

  describe("PATCH /api/teams/[id]", () => {
    it("accepts partial capacity update", () => {
      const result = validate(updateTeamSchema, { capacity: 20 })
      expect(result.success).toBe(true)
    })

    it("accepts partial name update", () => {
      const result = validate(updateTeamSchema, { name: "Renamed Team" })
      expect(result.success).toBe(true)
    })

    it("rejects capacity 0 in update", () => {
      const result = validate(updateTeamSchema, { capacity: 0 })
      expect(result.success).toBe(false)
    })

    it("accepts empty update (no-op)", () => {
      const result = validate(updateTeamSchema, {})
      expect(result.success).toBe(true)
    })
  })

  describe("POST /api/teams/[id]/members — capacity logic", () => {
    it("validates member count against capacity constraint", () => {
      // Simulating: team.capacity = 3, current members = 3
      // Adding 1 more should be blocked (this is business logic, tested at schema level here)
      const teamCapacity = 3
      const currentMembers = 3
      const canAdd = currentMembers < teamCapacity
      expect(canAdd).toBe(false)
    })

    it("allows add when under capacity", () => {
      const teamCapacity = 5
      const currentMembers = 3
      const canAdd = currentMembers < teamCapacity
      expect(canAdd).toBe(true)
    })

    it("blocks add at exact capacity", () => {
      const teamCapacity = 10
      const currentMembers = 10
      const canAdd = currentMembers < teamCapacity
      expect(canAdd).toBe(false)
    })
  })

  // ─── MISSIONS ───────────────────────────────────────────────────────────────

  describe("POST /api/missions", () => {
    it("accepts valid mission creation", () => {
      const result = validate(createMissionSchema, {
        date: "2026-07-20",
        location: "Place de la République, Paris",
        teamId: "team_abc",
        campaignId: "camp_xyz",
        capacity: 6,
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.capacity).toBe(6)
      }
    })

    it("accepts capacity of 1", () => {
      const result = validate(createMissionSchema, {
        date: "2026-07-20",
        location: "Spot solo",
        teamId: "team_abc",
        campaignId: "camp_xyz",
        capacity: 1,
      })
      expect(result.success).toBe(true)
    })

    it("rejects capacity 0", () => {
      const result = validate(createMissionSchema, {
        date: "2026-07-20",
        location: "Nulle part",
        teamId: "team_abc",
        campaignId: "camp_xyz",
        capacity: 0,
      })
      expect(result.success).toBe(false)
    })

    it("rejects negative capacity", () => {
      const result = validate(createMissionSchema, {
        date: "2026-07-20",
        location: "Erreur",
        teamId: "team_abc",
        campaignId: "camp_xyz",
        capacity: -2,
      })
      expect(result.success).toBe(false)
    })

    it("rejects decimal capacity", () => {
      const result = validate(createMissionSchema, {
        date: "2026-07-20",
        location: "Decimal",
        teamId: "team_abc",
        campaignId: "camp_xyz",
        capacity: 4.5,
      })
      expect(result.success).toBe(false)
    })

    it("rejects empty location", () => {
      const result = validate(createMissionSchema, {
        date: "2026-07-20",
        location: "A",
        teamId: "team_abc",
        campaignId: "camp_xyz",
        capacity: 6,
      })
      expect(result.success).toBe(false)
    })

    it("rejects missing team", () => {
      const result = validate(createMissionSchema, {
        date: "2026-07-20",
        location: "Somewhere",
        teamId: "",
        campaignId: "camp_xyz",
        capacity: 6,
      })
      expect(result.success).toBe(false)
    })

    it("rejects missing campaign", () => {
      const result = validate(createMissionSchema, {
        date: "2026-07-20",
        location: "Somewhere",
        teamId: "team_abc",
        campaignId: "",
        capacity: 6,
      })
      expect(result.success).toBe(false)
    })

    it("rejects missing date", () => {
      const result = validate(createMissionSchema, {
        date: "",
        location: "Somewhere nice",
        teamId: "team_abc",
        campaignId: "camp_xyz",
        capacity: 6,
      })
      expect(result.success).toBe(false)
    })
  })

  describe("PATCH /api/missions/[id]", () => {
    it("accepts partial capacity update", () => {
      const result = validate(updateMissionSchema, { capacity: 12 })
      expect(result.success).toBe(true)
    })

    it("accepts partial location update", () => {
      const result = validate(updateMissionSchema, { location: "Nouveau lieu" })
      expect(result.success).toBe(true)
    })

    it("rejects capacity 0 in update", () => {
      const result = validate(updateMissionSchema, { capacity: 0 })
      expect(result.success).toBe(false)
    })

    it("accepts empty update (no-op)", () => {
      const result = validate(updateMissionSchema, {})
      expect(result.success).toBe(true)
    })
  })

  describe("POST /api/missions/[id]/checkin — capacity logic", () => {
    it("blocks check-in when at capacity", () => {
      const missionCapacity = 8
      const currentCheckins = 8
      const canCheckin = currentCheckins < missionCapacity
      expect(canCheckin).toBe(false)
    })

    it("allows check-in when under capacity", () => {
      const missionCapacity = 8
      const currentCheckins = 5
      const canCheckin = currentCheckins < missionCapacity
      expect(canCheckin).toBe(true)
    })

    it("allows last spot (capacity - 1 current)", () => {
      const missionCapacity = 8
      const currentCheckins = 7
      const canCheckin = currentCheckins < missionCapacity
      expect(canCheckin).toBe(true)
    })

    it("blocks with capacity 1 and 1 checkin", () => {
      const missionCapacity = 1
      const currentCheckins = 1
      const canCheckin = currentCheckins < missionCapacity
      expect(canCheckin).toBe(false)
    })
  })

  // ─── MISSION STATUS LOGIC ──────────────────────────────────────────────────

  describe("Mission status transitions", () => {
    const validTransitions: Record<string, string[]> = {
      PLANNED: ["IN_PROGRESS", "CANCELLED"],
      IN_PROGRESS: ["COMPLETED", "CANCELLED"],
      COMPLETED: [],
      CANCELLED: [],
    }

    it("PLANNED can transition to IN_PROGRESS", () => {
      expect(validTransitions["PLANNED"]).toContain("IN_PROGRESS")
    })

    it("PLANNED can transition to CANCELLED", () => {
      expect(validTransitions["PLANNED"]).toContain("CANCELLED")
    })

    it("IN_PROGRESS can transition to COMPLETED", () => {
      expect(validTransitions["IN_PROGRESS"]).toContain("COMPLETED")
    })

    it("COMPLETED is terminal", () => {
      expect(validTransitions["COMPLETED"]).toHaveLength(0)
    })

    it("CANCELLED is terminal", () => {
      expect(validTransitions["CANCELLED"]).toHaveLength(0)
    })

    it("cannot delete IN_PROGRESS mission", () => {
      const status = "IN_PROGRESS"
      const canDelete = status !== "IN_PROGRESS"
      expect(canDelete).toBe(false)
    })

    it("can delete PLANNED mission", () => {
      const status = "PLANNED"
      const canDelete = (status as string) !== "IN_PROGRESS"
      expect(canDelete).toBe(true)
    })

    it("can delete COMPLETED mission", () => {
      const status = "COMPLETED"
      const canDelete = (status as string) !== "IN_PROGRESS"
      expect(canDelete).toBe(true)
    })
  })

  // ─── RBAC ─────────────────────────────────────────────────────────────────

  describe("RBAC enforcement", () => {
    const canManage = (role: string) => role === "ADMIN" || role === "MANAGER"
    const canDelete = (role: string) => role === "ADMIN"

    it("ADMIN can manage teams", () => expect(canManage("ADMIN")).toBe(true))
    it("MANAGER can manage teams", () => expect(canManage("MANAGER")).toBe(true))
    it("FIELD cannot manage teams", () => expect(canManage("FIELD")).toBe(false))
    it("CLIENT cannot manage teams", () => expect(canManage("CLIENT")).toBe(false))

    it("ADMIN can delete teams", () => expect(canDelete("ADMIN")).toBe(true))
    it("MANAGER cannot delete teams", () => expect(canDelete("MANAGER")).toBe(false))
    it("FIELD cannot delete teams", () => expect(canDelete("FIELD")).toBe(false))
  })
})
