import pino from 'pino'

const isDev = process.env.NODE_ENV !== 'production'

/**
 * Structured logger for the application.
 * - Development: pretty-printed to stdout
 * - Production: JSON format for log aggregation (Datadog, CloudWatch, etc.)
 */
export const logger = pino({
  level: process.env.LOG_LEVEL || (isDev ? 'debug' : 'info'),
  ...(isDev && {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'HH:MM:ss',
        ignore: 'pid,hostname',
      },
    },
  }),
  // Production: JSON output with structured fields
  ...(!isDev && {
    formatters: {
      level: (label: string) => ({ level: label }),
    },
    timestamp: pino.stdTimeFunctions.isoTime,
  }),
  // Base fields included in every log
  base: {
    service: 'f2f-manager',
    version: process.env.npm_package_version || '1.0.0',
  },
})

/**
 * Create a child logger with request context.
 */
export function createRequestLogger(context: {
  requestId?: string
  userId?: string
  organizationId?: string
  method?: string
  path?: string
}) {
  return logger.child(context)
}

/**
 * Log levels:
 * - fatal: System is unusable
 * - error: Error that needs attention
 * - warn: Unusual situation, not necessarily an error
 * - info: Normal operational messages (default in prod)
 * - debug: Detailed debugging info (default in dev)
 * - trace: Very detailed tracing
 */
export type LogLevel = 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace'
