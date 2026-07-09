import { NextRequest, NextResponse } from "next/server"
import { jwtVerify } from "jose"

const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "change-me-in-production-use-openssl-rand-base64-32"
)

const PUBLIC_PATHS = [
  "/login",
  "/api/auth/login",
  "/api/auth/register",
  "/api/health",
  "/",
  "/_next",
  "/favicon.ico",
  "/manifest.json",
  "/sw.js",
  "/legal",
  "/offline",
  "/sitemap.xml",
  "/robots.txt",
]

// Paths protected by their own auth mechanism (CRON_SECRET, Stripe signature, etc.)
const SELF_AUTH_PATHS = [
  "/api/cron/",
  "/api/webhooks/",
  "/api/onboarding/webhook/",
  "/api/onboarding/cron",
]

// ─── RATE LIMITING (in-memory, proxy-local) ─────────────────────────────────

interface RateLimitEntry {
  count: number
  resetAt: number
}

const rateLimitStore = new Map<string, RateLimitEntry>()

// Cleanup every 60s
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of rateLimitStore.entries()) {
      if (entry.resetAt < now) rateLimitStore.delete(key)
    }
  }, 60_000)
}

interface RateLimitConfig {
  limit: number
  windowSeconds: number
}

const RATE_CONFIGS: Record<string, RateLimitConfig> = {
  auth: { limit: 10, windowSeconds: 60 },
  export: { limit: 5, windowSeconds: 60 },
  api: { limit: 100, windowSeconds: 60 },
}

function getRateLimitConfig(pathname: string): RateLimitConfig {
  if (pathname.startsWith("/api/auth/")) return RATE_CONFIGS.auth
  if (pathname.startsWith("/api/export/")) return RATE_CONFIGS.export
  return RATE_CONFIGS.api
}

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  )
}

function checkRateLimit(key: string, config: RateLimitConfig): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now()
  const entry = rateLimitStore.get(key)

  if (!entry || entry.resetAt < now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + config.windowSeconds * 1000 })
    return { allowed: true, remaining: config.limit - 1, resetAt: now + config.windowSeconds * 1000 }
  }

  entry.count++
  rateLimitStore.set(key, entry)

  if (entry.count > config.limit) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt }
  }

  return { allowed: true, remaining: config.limit - entry.count, resetAt: entry.resetAt }
}

// ─── MAIN PROXY ─────────────────────────────────────────────────────────────

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public paths without any checks
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return addSecurityHeaders(NextResponse.next())
  }

  // Self-authenticated paths (crons, webhooks) — skip auth but apply rate limit
  const isSelfAuth = SELF_AUTH_PATHS.some((p) => pathname.startsWith(p))

  // ─── RATE LIMITING (all API routes) ───────────────────────────────────
  if (pathname.startsWith("/api/")) {
    const clientIp = getClientIp(request)
    const config = getRateLimitConfig(pathname)
    const result = checkRateLimit(`${clientIp}:${pathname.split("/").slice(0, 4).join("/")}`, config)

    if (!result.allowed) {
      const retryAfter = Math.ceil((result.resetAt - Date.now()) / 1000)
      const response = NextResponse.json(
        { error: "Trop de requêtes — réessayez plus tard" },
        { status: 429 }
      )
      response.headers.set("Retry-After", String(retryAfter))
      response.headers.set("X-RateLimit-Limit", String(config.limit))
      response.headers.set("X-RateLimit-Remaining", "0")
      response.headers.set("X-RateLimit-Reset", String(Math.ceil(result.resetAt / 1000)))
      return addSecurityHeaders(response)
    }
  }

  // Self-auth paths pass through after rate limit
  if (isSelfAuth) {
    return addSecurityHeaders(NextResponse.next())
  }

  // ─── AUTH CHECK (all non-public, non-self-auth routes) ────────────────
  const token = request.cookies.get("f2f-token")?.value

  if (!token) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
    }
    return NextResponse.redirect(new URL("/login", request.url))
  }

  try {
    const { payload } = await jwtVerify(token, SECRET)

    // Add user info to request headers for downstream use
    const response = NextResponse.next()
    response.headers.set("x-user-id", (payload.id as string) || "")
    response.headers.set("x-user-role", (payload.role as string) || "")
    response.headers.set("x-user-org", (payload.organizationId as string) || "")

    return addSecurityHeaders(response)
  } catch {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Session expirée" }, { status: 401 })
    }
    return NextResponse.redirect(new URL("/login", request.url))
  }
}

// ─── SECURITY HEADERS ───────────────────────────────────────────────────────

function addSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Frame-Options", "DENY")
  response.headers.set("X-Content-Type-Options", "nosniff")
  response.headers.set("X-XSS-Protection", "1; mode=block")
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)")
  return response
}

// ─── MATCHER — now covers ALL app routes ────────────────────────────────────

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/api/:path*",
  ],
}
