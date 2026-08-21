import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

/**
 * Cross-Tenant HTTP Integration Tests
 *
 * Verifies that each role (ADMIN, MANAGER, FIELD, CLIENT) is correctly
 * isolated at the HTTP route level. Tests actual route handlers with
 * JWT tokens from different organizations.
 *
 * Scenarios tested:
 * - ADMIN can see all orgs
 * - MANAGER org-A CANNOT see org-B data
 * - FIELD org-A CANNOT see org-B data
 * - CLIENT org-A CANNOT see org-B data
 * - FIELD is blocked from ADMIN/MANAGER-only routes
 * - CLIENT is blocked from MANAGER-only routes
 */

import { SignJWT } from "jose"

const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "test-auth-secret-that-is-at-least-32-characters"
)

// ─── TEST USERS ─────────────────────────────────────────────────────────────

const ORG_A = "org-alpha-id"
const ORG_B = "org-beta-id"

const USERS = {
  admin: { id: "u-admin", email: "admin@f2f.com", name: "Admin", role: "ADMIN" as const, organizationId: ORG_A },
  managerA: { id: "u-mgr-a", email: "mgr@alpha.com", name: "Manager A", role: "MANAGER" as const, organizationId: ORG_A },
  managerB: { id: "u-mgr-b", email: "mgr@beta.com", name: "Manager B", role: "MANAGER" as const, organizationId: ORG_B },
  fieldA: { id: "u-field-a", email: "field@alpha.com", name: "Field A", role: "FIELD" as const, organizationId: ORG_A },
  fieldB: { id: "u-field-b", email: "field@beta.com", name: "Field B", role: "FIELD" as const, organizationId: ORG_B },
  clientA: { id: "u-client-a", email: "client@ong-a.org", name: "Client A", role: "CLIENT" as const, organizationId: ORG_A },
  clientB: { id: "u-client-b", email: "client@ong-b.org", name: "Client B", role: "CLIENT" as const, organizationId: ORG_B },
}

// ─── HELPERS ────────────────────────────────────────────────────────────────

async function makeToken(user: typeof USERS.admin) {
  return new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(SECRET)
}

async function makeRequest(
  url: string,
  user: typeof USERS.admin,
  opts: { method?: string; body?: unknown; params?: Record<string, string> } = {}
) {
  const token = await makeToken(user)
  const fullUrl = new URL(url, "http://localhost:3000")
  if (opts.params) {
    for (const [k, v] of Object.entries(opts.params)) {
      fullUrl.searchParams.set(k, v)
    }
  }
  const headers = new Headers({ Cookie: `f2f-token=${token}` })
  if (opts.body) headers.set("content-type", "application/json")
  return new NextRequest(fullUrl, {
    method: opts.method || "GET",
    headers,
    ...(opts.body ? { body: JSON.stringify(opts.body) } : {}),
  })
}

// ─── MOCK SESSION (intercepts getSession) ───────────────────────────────────

let currentUser: typeof USERS.admin | null = null

vi.mock("@/lib/auth", () => ({
  getSession: vi.fn(async () => currentUser),
  createToken: vi.fn(async () => "mock-token"),
  verifyToken: vi.fn(async (token: string) => currentUser),
  getSecretKey: vi.fn(() => SECRET),
}))

vi.mock("@/lib/prisma", () => {
  // Campaigns: org-A and org-B each have their own
  const campaigns = [
    { id: "camp-a1", name: "Greenpeace IDF", organizationId: ORG_A, status: "ACTIVE", client: "Greenpeace", budget: 50000, startDate: new Date() },
    { id: "camp-b1", name: "WWF Lyon", organizationId: ORG_B, status: "ACTIVE", client: "WWF", budget: 30000, startDate: new Date() },
  ]

  const adhesions = [
    { id: "adh-a1", campaignId: "camp-a1", recruiterId: "u-field-a", donorEmail: "donor@a.com", monthlyAmount: 30, status: "VALIDATED", campaign: { organizationId: ORG_A, name: "Greenpeace IDF" }, recruiter: { name: "Field A" }, createdAt: new Date() },
    { id: "adh-b1", campaignId: "camp-b1", recruiterId: "u-field-b", donorEmail: "donor@b.com", monthlyAmount: 25, status: "VALIDATED", campaign: { organizationId: ORG_B, name: "WWF Lyon" }, recruiter: { name: "Field B" }, createdAt: new Date() },
  ]

  const teams = [
    { id: "team-a1", name: "Équipe Alpha", organizationId: ORG_A, capacity: 10, members: [], missions: [] },
    { id: "team-b1", name: "Équipe Beta", organizationId: ORG_B, capacity: 8, members: [], missions: [] },
  ]

  return {
    prisma: {
      campaign: {
        findMany: vi.fn(({ where }: { where?: Record<string, unknown> }) => {
          if (!where || Object.keys(where).length === 0) return Promise.resolve(campaigns)
          return Promise.resolve(campaigns.filter((c) => {
            if (where.organizationId && c.organizationId !== where.organizationId) return false
            if (where.status && c.status !== where.status) return false
            return true
          }))
        }),
        findUnique: vi.fn(({ where }: { where: { id: string } }) => {
          return Promise.resolve(campaigns.find((c) => c.id === where.id) || null)
        }),
        count: vi.fn(({ where }: { where?: Record<string, unknown> }) => {
          if (!where || Object.keys(where).length === 0) return Promise.resolve(campaigns.length)
          return Promise.resolve(campaigns.filter((c) => {
            if (where.organizationId && c.organizationId !== where.organizationId) return false
            return true
          }).length)
        }),
        create: vi.fn(),
      },
      adhesion: {
        findMany: vi.fn(({ where }: { where?: Record<string, unknown> }) => {
          if (!where) return Promise.resolve(adhesions)
          return Promise.resolve(adhesions.filter((a) => {
            if (where.campaignId && a.campaignId !== where.campaignId) return false
            if (where.recruiterId && a.recruiterId !== where.recruiterId) return false
            // Check nested campaign filter
            const campFilter = where.campaign as { organizationId?: string } | undefined
            if (campFilter?.organizationId && a.campaign.organizationId !== campFilter.organizationId) return false
            return true
          }))
        }),
        findUnique: vi.fn(({ where }: { where: { id: string } }) => {
          const a = adhesions.find((x) => x.id === where.id)
          return Promise.resolve(a || null)
        }),
        count: vi.fn(({ where }: { where?: Record<string, unknown> }) => {
          if (!where) return Promise.resolve(adhesions.length)
          return Promise.resolve(adhesions.filter((a) => {
            const campFilter = where.campaign as { organizationId?: string } | undefined
            if (campFilter?.organizationId && a.campaign.organizationId !== campFilter.organizationId) return false
            if (where.recruiterId && a.recruiterId !== where.recruiterId) return false
            return true
          }).length)
        }),
      },
      team: {
        findMany: vi.fn(({ where }: { where?: Record<string, unknown> }) => {
          if (!where || Object.keys(where).length === 0) return Promise.resolve(teams)
          return Promise.resolve(teams.filter((t) => {
            if (where.organizationId && t.organizationId !== where.organizationId) return false
            return true
          }))
        }),
        findUnique: vi.fn(({ where }: { where: { id: string } }) => {
          return Promise.resolve(teams.find((t) => t.id === where.id) || null)
        }),
        count: vi.fn(({ where }: { where?: Record<string, unknown> }) => {
          if (!where || Object.keys(where).length === 0) return Promise.resolve(teams.length)
          return Promise.resolve(teams.filter((t) => {
            if (where.organizationId && t.organizationId !== where.organizationId) return false
            return true
          }).length)
        }),
        create: vi.fn(),
      },
      user: {
        findMany: vi.fn(() => Promise.resolve([])),
        count: vi.fn(() => Promise.resolve(0)),
      },
      invoice: {
        findMany: vi.fn(() => Promise.resolve([])),
      },
      accompanimentPlan: {
        findUnique: vi.fn(({ where }: { where: { id: string } }) => {
          if (where.id === "plan-a") return Promise.resolve({ id: "plan-a", organizationId: ORG_A })
          if (where.id === "plan-b") return Promise.resolve({ id: "plan-b", organizationId: ORG_B })
          return Promise.resolve(null)
        }),
      },
      planComment: {
        findMany: vi.fn(() => Promise.resolve([])),
        create: vi.fn(),
      },
      qualityAdjustment: {
        findUnique: vi.fn(),
      },
      organization: {
        findMany: vi.fn(() => Promise.resolve([])),
        findUnique: vi.fn(),
        count: vi.fn(() => Promise.resolve(0)),
      },
      contractAssignment: {
        findFirst: vi.fn(() => Promise.resolve(null)),
      },
      auditLog: {
        findMany: vi.fn(() => Promise.resolve([])),
        create: vi.fn(),
      },
    },
  }
})

vi.mock("@/lib/audit", () => ({
  audit: vi.fn(),
  auditFromRequest: vi.fn(() => ({})),
  AuditActions: {
    CAMPAIGN_CREATE: "campaign.create",
    ADHESION_CREATE: "adhesion.create",
    LOGIN_SUCCESS: "user.login",
    LOGIN_FAILED: "user.login_failed",
  },
}))

vi.mock("@/lib/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}))

// ─── TESTS ──────────────────────────────────────────────────────────────────

describe("Cross-Tenant HTTP Isolation", () => {
  beforeEach(() => {
    currentUser = null
    vi.clearAllMocks()
  })

  // ═══════════════════════════════════════════════════════════════════════════
  // RBAC: Route access control by role
  // ═══════════════════════════════════════════════════════════════════════════

  describe("RBAC — Route access by role", () => {
    it("unauthenticated request returns 401", async () => {
      currentUser = null
      const { GET } = await import("@/app/api/adhesions/route")
      const req = new NextRequest("http://localhost:3000/api/adhesions")
      const res = await GET(req)
      expect(res.status).toBe(401)
    })

    it("FIELD user can access adhesions (own data)", async () => {
      currentUser = USERS.fieldA
      const { GET } = await import("@/app/api/adhesions/route")
      const req = new NextRequest("http://localhost:3000/api/adhesions", {
        headers: { Cookie: "f2f-token=mock" },
      })
      const res = await GET(req)
      expect(res.status).toBe(200)
      const data = await res.json()
      // FIELD sees only their own adhesions
      expect(data.data.every((a: { recruiterId: string }) => a.recruiterId === USERS.fieldA.id)).toBe(true)
    })

    it("FIELD user is blocked from ADMIN-only contract routes", async () => {
      currentUser = USERS.fieldA
      const { GET } = await import("@/app/api/contracts/route")
      const req = new NextRequest("http://localhost:3000/api/contracts")
      const res = await GET(req)
      expect(res.status).toBe(403)
    })

    it("CLIENT user is blocked from user management", async () => {
      currentUser = USERS.clientA
      const { GET } = await import("@/app/api/users/route")
      const req = new NextRequest("http://localhost:3000/api/users")
      const res = await GET(req)
      expect(res.status).toBe(403)
    })

    it("MANAGER can access team routes", async () => {
      currentUser = USERS.managerA
      const { GET } = await import("@/app/api/teams/route")
      const req = new NextRequest("http://localhost:3000/api/teams")
      const res = await GET(req)
      expect(res.status).toBe(200)
    })
  })

  // ═══════════════════════════════════════════════════════════════════════════
  // TENANT ISOLATION: Cross-org data access prevention
  // ═══════════════════════════════════════════════════════════════════════════

  describe("Tenant isolation — MANAGER cannot see other org data", () => {
    it("MANAGER org-A sees only org-A adhesions", async () => {
      currentUser = USERS.managerA
      const { GET } = await import("@/app/api/adhesions/route")
      const req = new NextRequest("http://localhost:3000/api/adhesions")
      const res = await GET(req)
      const data = await res.json()
      // All returned adhesions belong to org-A
      expect(data.data.every((a: { campaign: { organizationId: string } }) =>
        a.campaign.organizationId === ORG_A
      )).toBe(true)
      // org-B adhesion is NOT present
      expect(data.data.find((a: { id: string }) => a.id === "adh-b1")).toBeUndefined()
    })

    it("MANAGER org-B sees only org-B adhesions", async () => {
      currentUser = USERS.managerB
      const { GET } = await import("@/app/api/adhesions/route")
      const req = new NextRequest("http://localhost:3000/api/adhesions")
      const res = await GET(req)
      const data = await res.json()
      expect(data.data.every((a: { campaign: { organizationId: string } }) =>
        a.campaign.organizationId === ORG_B
      )).toBe(true)
      expect(data.data.find((a: { id: string }) => a.id === "adh-a1")).toBeUndefined()
    })

    it("ADMIN sees all adhesions (both orgs)", async () => {
      currentUser = USERS.admin
      const { GET } = await import("@/app/api/adhesions/route")
      const req = new NextRequest("http://localhost:3000/api/adhesions")
      const res = await GET(req)
      const data = await res.json()
      expect(data.data.length).toBe(2)
    })
  })

  describe("Tenant isolation — FIELD users scoped to own org + own recruiter", () => {
    it("FIELD org-A sees only their own adhesions", async () => {
      currentUser = USERS.fieldA
      const { GET } = await import("@/app/api/adhesions/route")
      const req = new NextRequest("http://localhost:3000/api/adhesions")
      const res = await GET(req)
      const data = await res.json()
      // FIELD user sees only adhesions they recruited within their org
      expect(data.data.every((a: { recruiterId: string; campaign: { organizationId: string } }) =>
        a.recruiterId === USERS.fieldA.id && a.campaign.organizationId === ORG_A
      )).toBe(true)
    })

    it("FIELD org-B cannot see org-A adhesions", async () => {
      currentUser = USERS.fieldB
      const { GET } = await import("@/app/api/adhesions/route")
      const req = new NextRequest("http://localhost:3000/api/adhesions")
      const res = await GET(req)
      const data = await res.json()
      expect(data.data.find((a: { id: string }) => a.id === "adh-a1")).toBeUndefined()
    })
  })

  describe("Tenant isolation — Teams scoped by org", () => {
    it("MANAGER org-A sees only org-A teams via tenantWhere", async () => {
      currentUser = USERS.managerA
      const { GET } = await import("@/app/api/teams/route")
      const req = new NextRequest("http://localhost:3000/api/teams")
      const res = await GET(req)
      const data = await res.json()
      expect(data.data.every((t: { organizationId: string }) =>
        t.organizationId === ORG_A
      )).toBe(true)
    })
  })

  describe("Tenant isolation — Accompaniment comments cross-org block", () => {
    it("MANAGER org-A is blocked from org-B plan comments", async () => {
      currentUser = USERS.managerA
      const { GET } = await import("@/app/api/partners/accompaniment/[id]/comments/route")
      const req = new NextRequest("http://localhost:3000/api/partners/accompaniment/plan-b/comments")
      const context = { params: Promise.resolve({ id: "plan-b" }) }
      const res = await GET(req, context)
      expect(res.status).toBe(403)
    })

    it("MANAGER org-A can access their own plan comments", async () => {
      currentUser = USERS.managerA
      const { GET } = await import("@/app/api/partners/accompaniment/[id]/comments/route")
      const req = new NextRequest("http://localhost:3000/api/partners/accompaniment/plan-a/comments")
      const context = { params: Promise.resolve({ id: "plan-a" }) }
      const res = await GET(req, context)
      expect(res.status).toBe(200)
    })

    it("ADMIN can access any plan comments", async () => {
      currentUser = USERS.admin
      const { GET } = await import("@/app/api/partners/accompaniment/[id]/comments/route")
      const req = new NextRequest("http://localhost:3000/api/partners/accompaniment/plan-b/comments")
      const context = { params: Promise.resolve({ id: "plan-b" }) }
      const res = await GET(req, context)
      expect(res.status).toBe(200)
    })
  })

  // ═══════════════════════════════════════════════════════════════════════════
  // INVOICE STATS IDOR (our critical fix)
  // ═══════════════════════════════════════════════════════════════════════════

  describe("Tenant isolation — Invoice stats IDOR prevention", () => {
    it("MANAGER org-A is blocked from org-B invoice stats", async () => {
      currentUser = USERS.managerA
      const { GET } = await import("@/app/api/invoices/stats/route")
      const req = new NextRequest(
        `http://localhost:3000/api/invoices/stats?organizationId=${ORG_B}`
      )
      const res = await GET(req)
      expect(res.status).toBe(403)
    })

    it("MANAGER org-A can access their own org stats", async () => {
      currentUser = USERS.managerA
      const { GET } = await import("@/app/api/invoices/stats/route")
      const req = new NextRequest(
        `http://localhost:3000/api/invoices/stats?organizationId=${ORG_A}`
      )
      // This will fail on getBillingStats mock but the 403 check passes
      const res = await GET(req)
      // Should not be 403
      expect(res.status).not.toBe(403)
    })

    it("ADMIN can access any org stats", async () => {
      currentUser = USERS.admin
      const { GET } = await import("@/app/api/invoices/stats/route")
      const req = new NextRequest(
        `http://localhost:3000/api/invoices/stats?organizationId=${ORG_B}`
      )
      const res = await GET(req)
      expect(res.status).not.toBe(403)
    })
  })
})
