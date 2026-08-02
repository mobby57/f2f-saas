import { NextRequest, NextResponse } from "next/server"
import { jwtVerify } from "jose"

const authSecret = process.env.AUTH_SECRET

if (!authSecret) {
  throw new Error("AUTH_SECRET must be configured")
}

const SECRET = new TextEncoder().encode(authSecret)

const PUBLIC_PATHS = [
  "/login",
  "/forgot-password",
  "/reset-password",
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
  "/api/health",
  "/api/docs",
  "/api/docs/openapi",
  "/api/contact",
  "/partners",
  "/partners/apply",
  "/",
  "/_next",
  "/favicon.ico",
  "/manifest.json",
  "/sw.js",
  "/legal",
  "/offline",
  "/sitemap.xml",
  "/robots.txt",
  "/api-docs",
  "/uploads",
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

function checkRateLimit(
  key: string,
  config: RateLimitConfig
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now()
  const entry = rateLimitStore.get(key)

  if (!entry || entry.resetAt < now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + config.windowSeconds * 1000 })
    return {
      allowed: true,
      remaining: config.limit - 1,
      resetAt: now + config.windowSeconds * 1000,
    }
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

  // ─── CORS PREFLIGHT ────────────────────────────────────────────────────
  if (pathname.startsWith("/api/") && request.method === "OPTIONS") {
    const response = new NextResponse(null, { status: 204 })
    return addCorsHeaders(addSecurityHeaders(response), request)
  }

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
    const result = checkRateLimit(
      `${clientIp}:${pathname.split("/").slice(0, 4).join("/")}`,
      config
    )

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

    // ─── ROLE-BASED ROUTE PROTECTION ─────────────────────────────────────
    const role = payload.role as string

    if (pathname.startsWith("/dashboard/admin") && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }
    if (pathname.startsWith("/dashboard/orchestrator") && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }
    if (pathname.startsWith("/dashboard/client") && !["ADMIN", "CLIENT"].includes(role)) {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }
    if (pathname.startsWith("/dashboard/partner") && !["ADMIN", "MANAGER"].includes(role)) {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }

    // Add user info to request headers for downstream use
    const response = NextResponse.next()
    response.headers.set("x-user-id", (payload.id as string) || "")
    response.headers.set("x-user-role", (payload.role as string) || "")
    response.headers.set("x-user-org", (payload.organizationId as string) || "")

    const secured = addSecurityHeaders(response)
    return pathname.startsWith("/api/") ? addCorsHeaders(secured, request) : secured
  } catch {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Session expirée" }, { status: 401 })
    }
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("redirect", pathname)
    loginUrl.searchParams.set("expired", "1")
    return NextResponse.redirect(loginUrl)
  }
}

// ─── SECURITY HEADERS ───────────────────────────────────────────────────────

function addSecurityHeaders(response: NextResponse): NextResponse {
  // Clickjacking
  response.headers.set("X-Frame-Options", "DENY")
  // MIME sniffing
  response.headers.set("X-Content-Type-Options", "nosniff")
  // XSS (legacy)
  response.headers.set("X-XSS-Protection", "1; mode=block")
  // Referrer
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
  // Permissions
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)")
  // HSTS (force HTTPS)
  response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
  // CSP — restrictive but functional for Next.js
  response.headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // Next.js requires inline + eval in dev
      "style-src 'self' 'unsafe-inline'", // Tailwind injects styles
      "img-src 'self' data: https:",
      "font-src 'self' data:",
      "connect-src 'self' https:",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; ")
  )
  return response
}

// ─── CORS (API routes only) ─────────────────────────────────────────────────

function addCorsHeaders(response: NextResponse, request: NextRequest): NextResponse {
  const origin = request.headers.get("origin")
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

  // Allow same-origin and configured app URL
  const allowedOrigins = [appUrl]
  if (process.env.CORS_ALLOWED_ORIGINS) {
    allowedOrigins.push(...process.env.CORS_ALLOWED_ORIGINS.split(",").map((o) => o.trim()))
  }

  if (origin && allowedOrigins.includes(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin)
    response.headers.set("Access-Control-Allow-Methods", "GET, POST, PATCH, PUT, DELETE, OPTIONS")
    response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization")
    response.headers.set("Access-Control-Allow-Credentials", "true")
    response.headers.set("Access-Control-Max-Age", "86400")
  }

  return response
}

// ─── MATCHER — now covers ALL app routes ────────────────────────────────────

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*"],
}
