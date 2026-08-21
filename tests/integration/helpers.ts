/**
 * Helpers for integration tests — simulates HTTP requests to API routes
 * without spinning up a full server. Uses direct route handler calls.
 */
import { NextRequest } from "next/server"
import { SignJWT } from "jose"

const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "test-auth-secret-that-is-at-least-32-characters"
)

export interface TestUser {
  id: string
  email: string
  name: string
  role: "ADMIN" | "MANAGER" | "FIELD" | "CLIENT"
  organizationId: string | null
}

// ─── Predefined test users matching seed data ─────────────────────────────────

export const USERS = {
  admin: {
    id: "admin-test-id",
    email: "admin@f2f.com",
    name: "Sophie Martin",
    role: "ADMIN" as const,
    organizationId: "org-test-id",
  },
  manager: {
    id: "manager-test-id",
    email: "manager@f2f.com",
    name: "Thomas Dubois",
    role: "MANAGER" as const,
    organizationId: "org-test-id",
  },
  field: {
    id: "field-test-id",
    email: "lucas@f2f.com",
    name: "Lucas Bernard",
    role: "FIELD" as const,
    organizationId: "org-test-id",
  },
  client: {
    id: "client-test-id",
    email: "client@greenpeace.org",
    name: "Greenpeace France",
    role: "CLIENT" as const,
    organizationId: "org-test-id",
  },
  // User from another organization (for tenant isolation tests)
  otherOrgField: {
    id: "other-field-id",
    email: "rival@other-agency.com",
    name: "Agent Rival",
    role: "FIELD" as const,
    organizationId: "org-other-id",
  },
}

/**
 * Generate a valid JWT token for a test user
 */
export async function generateToken(user: TestUser): Promise<string> {
  return new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(SECRET)
}

/**
 * Create a NextRequest with authentication cookie
 */
export async function createAuthRequest(
  url: string,
  user: TestUser,
  options: {
    method?: string
    body?: unknown
    searchParams?: Record<string, string>
  } = {}
): Promise<NextRequest> {
  const token = await generateToken(user)
  const fullUrl = new URL(url, "http://localhost:3000")

  if (options.searchParams) {
    for (const [key, value] of Object.entries(options.searchParams)) {
      fullUrl.searchParams.set(key, value)
    }
  }

  const headers = new Headers({
    Cookie: `f2f-token=${token}`,
    "Content-Type": "application/json",
  })

  const init: { method: string; headers: Headers; body?: string } = {
    method: options.method || "GET",
    headers,
  }

  if (options.body) {
    init.body = JSON.stringify(options.body)
  }

  return new NextRequest(fullUrl, init)
}

/**
 * Create an unauthenticated request (for public endpoints or 401 tests)
 */
export function createPublicRequest(
  url: string,
  options: { method?: string; body?: unknown } = {}
): NextRequest {
  const headers = new Headers({ "Content-Type": "application/json" })
  const init: { method: string; headers: Headers; body?: string } = {
    method: options.method || "GET",
    headers,
  }
  if (options.body) {
    init.body = JSON.stringify(options.body)
  }
  return new NextRequest(new URL(url, "http://localhost:3000"), init)
}

/**
 * Parse JSON response from a NextResponse
 */
export async function parseResponse<T = unknown>(response: Response): Promise<{
  status: number
  body: T
}> {
  const body = await response.json()
  return { status: response.status, body }
}
