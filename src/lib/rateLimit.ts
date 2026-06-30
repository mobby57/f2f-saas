/**
 * Simple in-memory rate limiter for API routes.
 * In production, replace with Redis-based limiter (e.g., @upstash/ratelimit).
 */

interface RateLimitEntry {
  count: number
  resetAt: number
}

const store = new Map<string, RateLimitEntry>()

// Clean up expired entries every 60s
setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of store.entries()) {
    if (entry.resetAt < now) store.delete(key)
  }
}, 60_000)

interface RateLimitConfig {
  /** Max requests allowed in the window */
  limit: number
  /** Window duration in seconds */
  windowSeconds: number
}

interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetAt: number
}

/**
 * Check rate limit for a given key (typically IP or user ID).
 */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig = { limit: 60, windowSeconds: 60 }
): RateLimitResult {
  const now = Date.now()
  const entry = store.get(key)

  if (!entry || entry.resetAt < now) {
    // New window
    store.set(key, { count: 1, resetAt: now + config.windowSeconds * 1000 })
    return { allowed: true, remaining: config.limit - 1, resetAt: now + config.windowSeconds * 1000 }
  }

  entry.count++
  store.set(key, entry)

  if (entry.count > config.limit) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt }
  }

  return { allowed: true, remaining: config.limit - entry.count, resetAt: entry.resetAt }
}

/**
 * Pre-configured rate limits for different route types.
 */
export const RATE_LIMITS = {
  auth: { limit: 10, windowSeconds: 60 }, // 10 login attempts per minute
  api: { limit: 100, windowSeconds: 60 }, // 100 API calls per minute
  export: { limit: 5, windowSeconds: 60 }, // 5 exports per minute
  pdf: { limit: 10, windowSeconds: 60 }, // 10 PDF generations per minute
}

/**
 * Get client identifier from request headers.
 */
export function getClientId(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  const real = request.headers.get("x-real-ip")
  return forwarded?.split(",")[0]?.trim() || real || "unknown"
}
