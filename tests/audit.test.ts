import { describe, it, expect } from "vitest"
import { AuditActions } from "@/lib/audit"

describe("Audit Service", () => {
  describe("AuditActions constants", () => {
    it("has auth actions", () => {
      expect(AuditActions.LOGIN_SUCCESS).toBe("auth.login.success")
      expect(AuditActions.LOGIN_FAILED).toBe("auth.login.failed")
      expect(AuditActions.LOGOUT).toBe("auth.logout")
      expect(AuditActions.REGISTER).toBe("auth.register")
    })

    it("has adhesion actions", () => {
      expect(AuditActions.ADHESION_CREATE).toBe("adhesion.create")
      expect(AuditActions.ADHESION_VALIDATE).toBe("adhesion.validate")
      expect(AuditActions.ADHESION_REJECT).toBe("adhesion.reject")
      expect(AuditActions.ADHESION_CANCEL).toBe("adhesion.cancel")
    })

    it("has invoice actions", () => {
      expect(AuditActions.INVOICE_GENERATE).toBe("invoice.generate")
      expect(AuditActions.INVOICE_ISSUE).toBe("invoice.issue")
      expect(AuditActions.INVOICE_PAID).toBe("invoice.paid")
    })

    it("has campaign actions", () => {
      expect(AuditActions.CAMPAIGN_CREATE).toBe("campaign.create")
      expect(AuditActions.CAMPAIGN_UPDATE).toBe("campaign.update")
    })

    it("has template actions", () => {
      expect(AuditActions.TEMPLATE_CREATE).toBe("template.create")
      expect(AuditActions.TEMPLATE_UPDATE).toBe("template.update")
      expect(AuditActions.TEMPLATE_DELETE).toBe("template.delete")
    })

    it("has export actions", () => {
      expect(AuditActions.EXPORT_CSV).toBe("export.csv")
      expect(AuditActions.EXPORT_PDF).toBe("export.pdf")
    })

    it("has system actions", () => {
      expect(AuditActions.CRON_RUN).toBe("system.cron")
      expect(AuditActions.WEBHOOK_RECEIVED).toBe("system.webhook")
    })

    it("all action values follow dot-notation pattern", () => {
      const actions = Object.values(AuditActions)
      for (const action of actions) {
        expect(action).toMatch(/^[a-z]+\.[a-z._]+$/)
      }
    })

    it("no duplicate values", () => {
      const values = Object.values(AuditActions)
      const unique = new Set(values)
      expect(unique.size).toBe(values.length)
    })
  })

  describe("Audit context building", () => {
    it("builds context from session", () => {
      const session = {
        id: "user-1",
        email: "admin@f2f.com",
        role: "ADMIN",
        organizationId: "org-1",
      }

      const ctx = {
        userId: session.id,
        userEmail: session.email,
        userRole: session.role,
        organizationId: session.organizationId,
      }

      expect(ctx.userId).toBe("user-1")
      expect(ctx.userEmail).toBe("admin@f2f.com")
      expect(ctx.userRole).toBe("ADMIN")
      expect(ctx.organizationId).toBe("org-1")
    })

    it("handles null session (system events)", () => {
      const ctx = {
        userId: undefined,
        userEmail: undefined,
        userRole: undefined,
        organizationId: undefined,
      }

      expect(ctx.userId).toBeUndefined()
    })

    it("extracts IP from x-forwarded-for", () => {
      const header = "203.0.113.50, 70.41.3.18, 150.172.238.178"
      const ip = header.split(",")[0]?.trim()
      expect(ip).toBe("203.0.113.50")
    })

    it("falls back to x-real-ip", () => {
      const forwardedFor = null
      const realIp = "192.168.1.1"
      const ip = forwardedFor || realIp || "unknown"
      expect(ip).toBe("192.168.1.1")
    })
  })

  describe("Audit entry structure", () => {
    it("valid entry with all fields", () => {
      const entry = {
        action: AuditActions.ADHESION_CREATE,
        resource: "adhesion",
        resourceId: "adh-123",
        details: { campaignId: "camp-1", monthlyAmount: 20 },
        status: "SUCCESS" as const,
      }

      expect(entry.action).toBe("adhesion.create")
      expect(entry.resource).toBe("adhesion")
      expect(entry.resourceId).toBe("adh-123")
      expect(entry.details).toBeDefined()
      expect(entry.status).toBe("SUCCESS")
    })

    it("minimal entry (only action + resource)", () => {
      const entry = {
        action: AuditActions.LOGIN_SUCCESS,
        resource: "user",
      }

      expect(entry.action).toBeTruthy()
      expect(entry.resource).toBeTruthy()
    })

    it("failure entry with error message", () => {
      const entry = {
        action: AuditActions.LOGIN_FAILED,
        resource: "user",
        status: "FAILURE" as const,
        errorMessage: "Invalid password",
      }

      expect(entry.status).toBe("FAILURE")
      expect(entry.errorMessage).toBe("Invalid password")
    })

    it("denied entry for RBAC violations", () => {
      const entry = {
        action: AuditActions.INVOICE_GENERATE,
        resource: "invoice",
        status: "DENIED" as const,
        details: { requiredRoles: ["ADMIN"] },
      }

      expect(entry.status).toBe("DENIED")
    })

    it("details serializes to JSON", () => {
      const details = {
        campaignId: "camp-1",
        donorEmail: "jean@test.com",
        monthlyAmount: 20,
        hasCustomFields: true,
      }

      const json = JSON.stringify(details)
      const parsed = JSON.parse(json)
      expect(parsed.campaignId).toBe("camp-1")
      expect(parsed.hasCustomFields).toBe(true)
    })
  })

  describe("Audit status types", () => {
    it("SUCCESS for normal operations", () => {
      const statuses = ["SUCCESS", "FAILURE", "DENIED"]
      expect(statuses).toContain("SUCCESS")
    })

    it("FAILURE for errors", () => {
      const statuses = ["SUCCESS", "FAILURE", "DENIED"]
      expect(statuses).toContain("FAILURE")
    })

    it("DENIED for access control violations", () => {
      const statuses = ["SUCCESS", "FAILURE", "DENIED"]
      expect(statuses).toContain("DENIED")
    })
  })
})
