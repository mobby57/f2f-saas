/**
 * Rate limiter with Redis (Upstash) in production and in-memory fallback for dev.
 *
 * Configuration:
 * - Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in .env for Redis
 * - Without these env vars, falls back to in-memory (dev/test only)
 */

import { logger } from './logger'

// ─── Types ──────────────────────────────────────────────────────────────────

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

// ─── In-Memory Store (dev/test fallback) ────────────────────────────────────

interface RateLimitEntry {
  count: number
  resetAt: number
}

const memoryStore = new Map<string, RateLimitEntry>()

// Clean up expired entries every 60s
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of memoryStore.entries()) {
      if (entry.resetAt < now) memoryStore.delete(key)
    }
  }, 60_000)
}

function checkMemoryRateLimit(key: string, config: RateLimitConfig): RateLimitResult {
  const now = Date.now()
  const entry = memoryStore.get(key)

  if (!entry || entry.resetAt < now) {
    memoryStore.set(key, { count: 1, resetAt: now + config.windowSeconds * 1000 })
    return { allowed: true, remaining: config.limit - 1, resetAt: now + config.windowSeconds * 1000 }
  }

  entry.count++
  memoryStore.set(key, entry)

  if (entry.count > config.limit) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt }
  }

  return { allowed: true, remaining: config.limit - entry.count, resetAt: entry.resetAt }
}

// ─── Redis Store (production) ───────────────────────────────────────────────

let redisClient: import('@upstash/redis').Redis | null = null
let Ratelimit: typeof import('@upstash/ratelimit').Ratelimit | null = null

const useRedis = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN)

if (useRedis) {
  try {
    // Dynamic import for optional dependency
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Redis } = require('@upstash/redis') as typeof import('@upstash/redis')
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const ratelimit = require('@upstash/ratelimit') as typeof import('@upstash/ratelimit')
    
    redisClient = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    })
    Ratelimit = ratelimit.Ratelimit
    
    logger.info('Rate limiting: Redis (Upstash) connected')
  } catch (error) {
    logger.warn({ error }, 'Rate limiting: Failed to connect Redis, falling back to in-memory')
  }
}

// Cache Ratelimit instances by config
const rateLimiters = new Map<string, InstanceType<typeof import('@upstash/ratelimit').Ratelimit>>()

function getRedisLimiter(config: RateLimitConfig) {
  const key = `${config.limit}:${config.windowSeconds}`
  if (!rateLimiters.has(key) && Ratelimit && redisClient) {
    rateLimiters.set(key, new Ratelimit({
      redis: redisClient,
      limiter: Ratelimit.slidingWindow(config.limit, `${config.windowSeconds} s`),
      prefix: 'f2f:rl',
      analytics: true,
    }))
  }
  return rateLimiters.get(key)
}

async function checkRedisRateLimit(key: string, config: RateLimitConfig): Promise<RateLimitResult> {
  const limiter = getRedisLimiter(config)
  if (!limiter) {
    return checkMemoryRateLimit(key, config)
  }

  try {
    const result = await limiter.limit(key)
    return {
      allowed: result.success,
      remaining: result.remaining,
      resetAt: result.reset,
    }
  } catch (error) {
    logger.error({ error, key }, 'Redis rate limit error, falling back to memory')
    return checkMemoryRateLimit(key, config)
  }
}

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Check rate limit for a given key (IP or user ID).
 * Uses Redis in production (if configured), in-memory otherwise.
 * 
 * Note: This is synchronous for backward compat. In Redis mode it still
 * works sync by using the memory fallback. For full Redis async, use checkRateLimitAsync.
 */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig = { limit: 60, windowSeconds: 60 }
): RateLimitResult {
  // Synchronous version always uses memory (backward compat with existing tests/code)
  return checkMemoryRateLimit(key, config)
}

/**
 * Async rate limit check — uses Redis when available.
 * Preferred for API routes.
 */
export async function checkRateLimitAsync(
  key: string,
  config: RateLimitConfig = { limit: 60, windowSeconds: 60 }
): Promise<RateLimitResult> {
  if (useRedis && redisClient) {
    return checkRedisRateLimit(key, config)
  }
  return checkMemoryRateLimit(key, config)
}

/**
 * Pre-configured rate limits for different route types.
 */
export const RATE_LIMITS = {
  auth: { limit: 10, windowSeconds: 60 },
  api: { limit: 100, windowSeconds: 60 },
  export: { limit: 5, windowSeconds: 60 },
  pdf: { limit: 10, windowSeconds: 60 },
}

/**
 * Get client identifier from request headers.
 */
export function getClientId(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  const real = request.headers.get("x-real-ip")
  return forwarded?.split(",")[0]?.trim() || real || "unknown"
}

/**
 * Check if Redis is available for rate limiting.
 */
export function isRedisAvailable(): boolean {
  return useRedis && redisClient !== null
}
