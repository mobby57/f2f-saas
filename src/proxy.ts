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

export function proxy(request: NextRequest) {
  return handleAuth(request)
}

async function handleAuth(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public paths
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return addSecurityHeaders(NextResponse.next())
  }

  // Check for auth token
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

/**
 * Add security headers to all responses passing through proxy
 */
function addSecurityHeaders(response: NextResponse): NextResponse {
  // Prevent clickjacking
  response.headers.set("X-Frame-Options", "DENY")
  // Prevent MIME sniffing
  response.headers.set("X-Content-Type-Options", "nosniff")
  // XSS protection (legacy browsers)
  response.headers.set("X-XSS-Protection", "1; mode=block")

  return response
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/api/organizations/:path*",
    "/api/campaigns/:path*",
    "/api/adhesions/:path*",
    "/api/quality/:path*",
    "/api/billing/:path*",
    "/api/export/:path*",
    "/api/invoices/:path*",
    "/api/simulation/:path*",
    "/api/pricing/:path*",
  ],
}
