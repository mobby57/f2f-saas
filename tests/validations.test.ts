import { describe, it, expect } from "vitest"
import {
  loginSchema,
  registerSchema,
  createOrganizationSchema,
  createCampaignSchema,
  createAdhesionSchema,
  validate,
} from "@/lib/validations"

describe("Validation Schemas", () => {
  describe("loginSchema", () => {
    it("accepts valid credentials", () => {
      const result = validate(loginSchema, { email: "test@test.com", password: "1234" })
      expect(result.success).toBe(true)
    })

    it("rejects invalid email", () => {
      const result = validate(loginSchema, { email: "not-email", password: "1234" })
      expect(result.success).toBe(false)
    })

    it("rejects short password", () => {
      const result = validate(loginSchema, { email: "test@test.com", password: "12" })
      expect(result.success).toBe(false)
    })

    it("rejects missing fields", () => {
      const result = validate(loginSchema, {})
      expect(result.success).toBe(false)
    })
  })

  describe("registerSchema", () => {
    it("accepts valid registration", () => {
      const result = validate(registerSchema, {
        email: "new@test.com",
        password: "securepass",
        name: "Test User",
      })
      expect(result.success).toBe(true)
    })

    it("requires minimum 8 chars password", () => {
      const result = validate(registerSchema, {
        email: "new@test.com",
        password: "short",
        name: "Test",
      })
      expect(result.success).toBe(false)
    })

    it("rejects client-supplied role or organization assignment", () => {
      const result = validate(registerSchema, {
        email: "new@test.com",
        password: "securepass",
        name: "Test",
        role: "ADMIN",
        organizationId: "other-tenant",
      })
      expect(result.success).toBe(false)
    })
  })

  describe("createOrganizationSchema", () => {
    it("accepts minimal valid org", () => {
      const result = validate(createOrganizationSchema, { name: "Test Org" })
      expect(result.success).toBe(true)
    })

    it("rejects empty name", () => {
      const result = validate(createOrganizationSchema, { name: "" })
      expect(result.success).toBe(false)
    })

    it("accepts full org data", () => {
      const result = validate(createOrganizationSchema, {
        name: "Big Corp",
        siret: "123456789",
        email: "contact@bigcorp.fr",
        phone: "+33 1 23 45 67 89",
        revenuePerAdhesion: 280,
      })
      expect(result.success).toBe(true)
    })
  })

  describe("createCampaignSchema", () => {
    it("accepts valid campaign", () => {
      const result = validate(createCampaignSchema, {
        name: "Campaign 2027",
        client: "Greenpeace",
        budget: 500000,
        startDate: "2027-01-15",
      })
      expect(result.success).toBe(true)
    })

    it("rejects negative budget", () => {
      const result = validate(createCampaignSchema, {
        name: "Bad Campaign",
        client: "X",
        budget: -100,
        startDate: "2027-01-15",
      })
      expect(result.success).toBe(false)
    })
  })

  describe("createAdhesionSchema", () => {
    it("accepts valid adhesion", () => {
      const result = validate(createAdhesionSchema, {
        campaignId: "abc123",
        recruiterId: "def456",
        donorFirstName: "Jean",
        donorLastName: "Dupont",
        donorEmail: "jean@example.com",
        iban: "FR7630001007941234567890185",
        monthlyAmount: 15,
        signature: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==",
      })
      expect(result.success).toBe(true)
    })

    it("rejects amount below 5€", () => {
      const result = validate(createAdhesionSchema, {
        campaignId: "abc123",
        recruiterId: "def456",
        donorFirstName: "Jean",
        donorLastName: "Dupont",
        donorEmail: "jean@example.com",
        iban: "FR7630001007941234567890185",
        monthlyAmount: 3,
        signature: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==",
      })
      expect(result.success).toBe(false)
    })

    it("rejects invalid donor email", () => {
      const result = validate(createAdhesionSchema, {
        campaignId: "abc123",
        recruiterId: "def456",
        donorFirstName: "Jean",
        donorLastName: "Dupont",
        donorEmail: "not-an-email",
        iban: "FR7630001007941234567890185",
        monthlyAmount: 15,
        signature: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==",
      })
      expect(result.success).toBe(false)
    })

    it("rejects short IBAN", () => {
      const result = validate(createAdhesionSchema, {
        campaignId: "abc123",
        recruiterId: "def456",
        donorFirstName: "Jean",
        donorLastName: "Dupont",
        donorEmail: "jean@example.com",
        iban: "FR76",
        monthlyAmount: 15,
        signature: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==",
      })
      expect(result.success).toBe(false)
    })

    it("accepts a PNG signature captured by the signature pad", () => {
      const result = validate(createAdhesionSchema, {
        campaignId: "abc123",
        donorFirstName: "Jean",
        donorLastName: "Dupont",
        donorEmail: "jean@example.com",
        iban: "FR7630001007941234567890185",
        monthlyAmount: 15,
        signature: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==",
      })
      expect(result.success).toBe(true)
    })

    it("rejects a signature with an unsupported format", () => {
      const result = validate(createAdhesionSchema, {
        campaignId: "abc123",
        donorFirstName: "Jean",
        donorLastName: "Dupont",
        donorEmail: "jean@example.com",
        iban: "FR7630001007941234567890185",
        monthlyAmount: 15,
        signature: "data:image/svg+xml;base64,PHN2Zz4=",
      })
      expect(result.success).toBe(false)
    })
  })
})
