"use client"

import { useEffect } from "react"

/**
 * Reports Web Vitals metrics.
 * In production, sends to analytics endpoint.
 */
export function WebVitals() {
  useEffect(() => {
    if (typeof window === "undefined") return
    if (process.env.NODE_ENV !== "production") return

    import("web-vitals").then(({ onCLS, onINP, onLCP, onFCP, onTTFB }) => {
      const report = (metric: { name: string; value: number; id: string }) => {
        const body = JSON.stringify({
          name: metric.name,
          value: metric.value,
          id: metric.id,
          page: window.location.pathname,
          timestamp: Date.now(),
        })

        if (navigator.sendBeacon) {
          navigator.sendBeacon("/api/analytics/vitals", body)
        }
      }

      onCLS(report)
      onINP(report)
      onLCP(report)
      onFCP(report)
      onTTFB(report)
    }).catch(() => {})
  }, [])

  return null
}
