import * as Sentry from "@sentry/nextjs"

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Performance monitoring
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.2 : 1.0,

  // Set environment
  environment: process.env.NODE_ENV || "development",

  // Only send in production
  enabled: !!process.env.NEXT_PUBLIC_SENTRY_DSN,
})
