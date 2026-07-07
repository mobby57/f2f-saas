import * as Sentry from "@sentry/nextjs"

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Performance monitoring
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.2 : 1.0,

  // Set environment
  environment: process.env.NODE_ENV || "development",

  // Only send in production (or if DSN is explicitly set)
  enabled: !!process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Filter noisy errors
  ignoreErrors: [
    "NEXT_NOT_FOUND",
    "NEXT_REDIRECT",
    /ResizeObserver loop/,
    /Network request failed/,
  ],
})
