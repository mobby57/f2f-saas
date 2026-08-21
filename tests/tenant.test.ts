import { describe, it, expect } from "vitest"
import { tenantWhere, tenantWhereByCampaign, tenantWhereUser, belongsToTenant } from "@/lib/tenant"
import type { TenantContext } from "@/lib/tenant"

function makeCtx(overrides: Partial<TenantContext> = {}): TenantContext {
  return {
    user: { id: "u1", email: "test@test.com", name: "Test", role: "MANAGER", organizationId: "org-1" } as TenantContext["user"],
    organizationId: "org-1",
    isAdmin: false,
    ...overrides,
  }
}

describe("Tenant Isolation", () => {
  describe("tenantWhere", () => {
    it("ADMIN gets empty where clause (sees all)", () => {
      const ctx = makeCtx({ isAdmin: true })
      expect(tenantWhere(ctx)).toEqual({})
    })

    it("MANAGER gets scoped by organizationId", () => {
      const ctx = makeCtx({ isAdmin: false, organizationId: "org-abc" })
      expect(tenantWhere(ctx)).toEqual({ organizationId: "org-abc" })
    })

    it("FIELD user gets scoped by organizationId", () => {
      const ctx = makeCtx({ isAdmin: false, organizationId: "org-xyz" })
      expect(tenantWhere(ctx)).toEqual({ organizationId: "org-xyz" })
    })

    it("null orgId returns null filter", () => {
      const ctx = makeCtx({ isAdmin: false, organizationId: null })
      expect(tenantWhere(ctx)).toEqual({ organizationId: null })
    })

    it("supports custom org field name", () => {
      const ctx = makeCtx({ organizationId: "org-1" })
      expect(tenantWhere(ctx, "orgId")).toEqual({ orgId: "org-1" })
    })
  })

  describe("tenantWhereByCampaign", () => {
    it("ADMIN gets empty clause", () => {
      const ctx = makeCtx({ isAdmin: true })
      expect(tenantWhereByCampaign(ctx)).toEqual({})
    })

    it("non-ADMIN gets nested campaign filter", () => {
      const ctx = makeCtx({ organizationId: "org-99" })
      expect(tenantWhereByCampaign(ctx)).toEqual({
        campaign: { organizationId: "org-99" },
      })
    })

    it("null orgId returns empty clause", () => {
      const ctx = makeCtx({ isAdmin: false, organizationId: null })
      expect(tenantWhereByCampaign(ctx)).toEqual({})
    })
  })

  describe("tenantWhereUser", () => {
    it("ADMIN gets empty clause", () => {
      const ctx = makeCtx({ isAdmin: true })
      expect(tenantWhereUser(ctx)).toEqual({})
    })

    it("non-ADMIN gets scoped by org", () => {
      const ctx = makeCtx({ organizationId: "org-42" })
      expect(tenantWhereUser(ctx)).toEqual({ organizationId: "org-42" })
    })
  })

  describe("belongsToTenant", () => {
    it("ADMIN can access any resource", () => {
      const ctx = makeCtx({ isAdmin: true, organizationId: "org-1" })
      expect(belongsToTenant(ctx, "org-999")).toBe(true)
    })

    it("ADMIN can access null-org resources", () => {
      const ctx = makeCtx({ isAdmin: true })
      expect(belongsToTenant(ctx, null)).toBe(true)
    })

    it("user can access own org resource", () => {
      const ctx = makeCtx({ organizationId: "org-1" })
      expect(belongsToTenant(ctx, "org-1")).toBe(true)
    })

    it("user cannot access other org resource", () => {
      const ctx = makeCtx({ organizationId: "org-1" })
      expect(belongsToTenant(ctx, "org-2")).toBe(false)
    })

    it("user with null org cannot access any org resource", () => {
      const ctx = makeCtx({ organizationId: null })
      expect(belongsToTenant(ctx, "org-1")).toBe(false)
    })

    it("user with null org can access null-org resource", () => {
      const ctx = makeCtx({ organizationId: null })
      expect(belongsToTenant(ctx, null)).toBe(true)
    })
  })
})
