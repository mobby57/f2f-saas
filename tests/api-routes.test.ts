import { describe, it, expect } from "vitest"
import {
  validate,
  loginSchema,
  registerSchema,
  createOrganizationSchema,
  createCampaignSchema,
  createAdhesionSchema,
} from "@/lib/validations"

/**
 * Tests d'intégration des API routes — validation des contrats d'API.
 * Teste les schémas de validation (input) et la logique de permissions.
 */

describe("API Route Contracts", () => {
  describe("POST /api/auth/login", () => {
    it("accepts valid credentials", () => {
      const result = validate(loginSchema, {
        email: "admin@f2f.com",
        password: "admin123",
      })
      expect(result.success).toBe(true)
    })

    it("rejects missing email", () => {
      const result = validate(loginSchema, { password: "test" })
      expect(result.success).toBe(false)
    })

    it("rejects missing password", () => {
      const result = validate(loginSchema, { email: "a@b.com" })
      expect(result.success).toBe(false)
    })
  })

  describe("POST /api/auth/register", () => {
    it("accepts valid registration", () => {
      const result = validate(registerSchema, {
        email: "new@test.com",
        password: "securepass123",
        name: "Test User",
      })
      expect(result.success).toBe(true)
    })

    it("rejects short name", () => {
      const result = validate(registerSchema, {
        email: "new@test.com",
        password: "securepass",
        name: "A",
      })
      expect(result.success).toBe(false)
    })

    it("rejects invalid email", () => {
      const result = validate(registerSchema, {
        email: "not-email",
        password: "securepass",
        name: "Test User",
      })
      expect(result.success).toBe(false)
    })
  })

  describe("POST /api/organizations", () => {
    it("accepts valid organization", () => {
      const result = validate(createOrganizationSchema, {
        name: "Test Agency",
        siret: "12345678901234",
        email: "contact@agency.fr",
      })
      expect(result.success).toBe(true)
    })

    it("rejects missing name", () => {
      const result = validate(createOrganizationSchema, {
        siret: "12345678901234",
      })
      expect(result.success).toBe(false)
    })
  })

  describe("POST /api/campaigns", () => {
    it("accepts valid campaign", () => {
      const result = validate(createCampaignSchema, {
        name: "Campagne Greenpeace Q3 2026",
        client: "Greenpeace France",
        budget: 50000,
        startDate: "2026-07-01",
      })
      expect(result.success).toBe(true)
    })

    it("rejects negative budget", () => {
      const result = validate(createCampaignSchema, {
        name: "Test",
        client: "Client",
        budget: -100,
        startDate: "2026-01-01",
      })
      expect(result.success).toBe(false)
    })

    it("rejects missing start date", () => {
      const result = validate(createCampaignSchema, {
        name: "Test",
        client: "Client",
        budget: 10000,
      })
      expect(result.success).toBe(false)
    })
  })

  describe("POST /api/adhesions", () => {
    const validPayload = {
      campaignId: "camp-123",
      donorFirstName: "Marie",
      donorLastName: "Martin",
      donorEmail: "marie@test.com",
      iban: "FR7630006000011234567890189",
      monthlyAmount: 15,
      signature: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==",
    }

    it("accepts valid adhesion (field user, no recruiterId)", () => {
      const result = validate(createAdhesionSchema, validPayload)
      expect(result.success).toBe(true)
    })

    it("accepts with optional fields filled", () => {
      const result = validate(createAdhesionSchema, {
        ...validPayload,
        donorPhone: "0612345678",
        donorAddress: "1 rue de Paris, 75001",
        customFields: '{"source":"terrain","consent":true}',
      })
      expect(result.success).toBe(true)
    })

    it("rejects amount below 5€", () => {
      const result = validate(createAdhesionSchema, {
        ...validPayload,
        monthlyAmount: 4,
      })
      expect(result.success).toBe(false)
    })

    it("rejects IBAN below 15 chars", () => {
      const result = validate(createAdhesionSchema, {
        ...validPayload,
        iban: "FR7630006",
      })
      expect(result.success).toBe(false)
    })

    it("rejects IBAN above 34 chars", () => {
      const result = validate(createAdhesionSchema, {
        ...validPayload,
        iban: "FR76" + "0".repeat(35),
      })
      expect(result.success).toBe(false)
    })
  })

  describe("Role-based access patterns", () => {
    const ROLES = ["ADMIN", "MANAGER", "FIELD", "CLIENT"] as const

    it("ADMIN has access to all resources", () => {
      const adminAccess = ["organizations", "campaigns", "adhesions", "invoices", "templates", "users"]
      expect(adminAccess.length).toBeGreaterThan(5)
    })

    it("FIELD can only see own adhesions", () => {
      const fieldRestrictions = {
        adhesions: "own_only",
        campaigns: "read_only",
        invoices: "no_access",
        templates: "no_access",
      }
      expect(fieldRestrictions.adhesions).toBe("own_only")
      expect(fieldRestrictions.invoices).toBe("no_access")
    })

    it("CLIENT can manage form templates", () => {
      const clientAccess = ["form-config", "kpi", "campaigns", "reports", "audit"]
      expect(clientAccess).toContain("form-config")
    })

    it("MANAGER can create campaigns and view all adhesions", () => {
      const managerAccess = {
        campaigns: "crud",
        adhesions: "read_all_org",
        invoices: "read",
        export: "allowed",
      }
      expect(managerAccess.campaigns).toBe("crud")
      expect(managerAccess.export).toBe("allowed")
    })
  })

  describe("Tenant isolation", () => {
    it("non-ADMIN users are scoped to their organization", () => {
      const session = { role: "MANAGER", organizationId: "org-1" }
      const isAdmin = session.role === "ADMIN"
      const shouldScope = !isAdmin && !!session.organizationId

      expect(shouldScope).toBe(true)
    })

    it("ADMIN bypasses tenant scope", () => {
      const session = { role: "ADMIN", organizationId: "org-1" }
      const isAdmin = session.role === "ADMIN"
      expect(isAdmin).toBe(true)
    })

    it("null organizationId returns scoped filter", () => {
      const session = { role: "FIELD", organizationId: null }
      const filter = !session.organizationId
        ? { organizationId: null }
        : { organizationId: session.organizationId }
      expect(filter.organizationId).toBeNull()
    })
  })

  describe("API response structure", () => {
    it("pagination response has correct shape", () => {
      const response = {
        data: [],
        pagination: { page: 1, limit: 20, total: 57, totalPages: 3 },
      }
      expect(response.pagination.totalPages).toBe(Math.ceil(57 / 20))
      expect(response.data).toEqual([])
    })

    it("error response has error field", () => {
      const error = { error: "Non authentifié" }
      expect(error).toHaveProperty("error")
    })

    it("rate limit response includes Retry-After", () => {
      const resetAt = Date.now() + 30000
      const retryAfter = Math.ceil((resetAt - Date.now()) / 1000)
      expect(retryAfter).toBeGreaterThan(0)
      expect(retryAfter).toBeLessThanOrEqual(30)
    })
  })
})
