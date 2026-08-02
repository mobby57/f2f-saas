import { logger } from './logger'

/**
 * Application Performance Monitoring (APM) Service
 * 
 * Tracks:
 * - Request latency (p50, p95, p99)
 * - Error rates
 * - Slow queries
 * - Business metrics (adhesions/hour, quality score trends)
 * 
 * In production, these metrics are exported to external services
 * (Datadog, CloudWatch, Prometheus) via structured logs.
 * In dev, they're available via /api/metrics (admin only).
 */

interface MetricEntry {
  name: string
  value: number
  tags: Record<string, string>
  timestamp: number
}

interface LatencyBucket {
  count: number
  sum: number
  min: number
  max: number
  p95Values: number[] // Keep last N values for percentile calc
}

const MAX_SAMPLES = 1000

class APMService {
  private latencies: Map<string, LatencyBucket> = new Map()
  private counters: Map<string, number> = new Map()
  private gauges: Map<string, number> = new Map()
  private errors: Map<string, number> = new Map()
  private startTime = Date.now()

  /**
   * Record a request latency
   */
  recordLatency(route: string, method: string, durationMs: number, statusCode: number) {
    const key = `${method} ${route}`
    const bucket = this.latencies.get(key) || {
      count: 0,
      sum: 0,
      min: Infinity,
      max: 0,
      p95Values: [],
    }

    bucket.count++
    bucket.sum += durationMs
    bucket.min = Math.min(bucket.min, durationMs)
    bucket.max = Math.max(bucket.max, durationMs)
    bucket.p95Values.push(durationMs)
    if (bucket.p95Values.length > MAX_SAMPLES) {
      bucket.p95Values.shift()
    }

    this.latencies.set(key, bucket)

    // Log slow requests
    if (durationMs > 1000) {
      logger.warn({ route, method, durationMs, statusCode }, 'Slow request detected')
    }

    // Track errors
    if (statusCode >= 500) {
      this.incrementCounter(`errors.5xx.${key}`)
    } else if (statusCode >= 400) {
      this.incrementCounter(`errors.4xx.${key}`)
    }
  }

  /**
   * Increment a counter metric
   */
  incrementCounter(name: string, amount = 1) {
    this.counters.set(name, (this.counters.get(name) || 0) + amount)
  }

  /**
   * Set a gauge value
   */
  setGauge(name: string, value: number) {
    this.gauges.set(name, value)
  }

  /**
   * Record an error
   */
  recordError(route: string, errorType: string) {
    const key = `${route}:${errorType}`
    this.errors.set(key, (this.errors.get(key) || 0) + 1)
  }

  /**
   * Get all metrics as a summary
   */
  getSummary(): {
    uptime: number
    requests: {
      route: string
      count: number
      avgMs: number
      p95Ms: number
      maxMs: number
      errorRate: number
    }[]
    counters: Record<string, number>
    gauges: Record<string, number>
    topErrors: { key: string; count: number }[]
  } {
    const requests = Array.from(this.latencies.entries()).map(([route, bucket]) => {
      const sorted = [...bucket.p95Values].sort((a, b) => a - b)
      const p95Index = Math.floor(sorted.length * 0.95)
      const errorKey4xx = `errors.4xx.${route}`
      const errorKey5xx = `errors.5xx.${route}`
      const errorCount = (this.counters.get(errorKey4xx) || 0) + (this.counters.get(errorKey5xx) || 0)

      return {
        route,
        count: bucket.count,
        avgMs: Math.round(bucket.sum / bucket.count),
        p95Ms: Math.round(sorted[p95Index] || 0),
        maxMs: Math.round(bucket.max),
        errorRate: bucket.count > 0 ? Math.round((errorCount / bucket.count) * 100) : 0,
      }
    }).sort((a, b) => b.count - a.count)

    const topErrors = Array.from(this.errors.entries())
      .map(([key, count]) => ({ key, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)

    return {
      uptime: Math.round((Date.now() - this.startTime) / 1000),
      requests,
      counters: Object.fromEntries(this.counters),
      gauges: Object.fromEntries(this.gauges),
      topErrors,
    }
  }

  /**
   * Reset metrics (useful for testing)
   */
  reset() {
    this.latencies.clear()
    this.counters.clear()
    this.gauges.clear()
    this.errors.clear()
  }
}

// Singleton instance
export const apm = new APMService()

/**
 * Helper: wrap an async function with latency tracking
 */
export function withTiming<T>(
  name: string,
  fn: () => Promise<T>
): Promise<T> {
  const start = Date.now()
  return fn().finally(() => {
    const duration = Date.now() - start
    apm.setGauge(`timing.${name}`, duration)
    if (duration > 500) {
      logger.warn({ operation: name, durationMs: duration }, 'Slow operation')
    }
  })
}
