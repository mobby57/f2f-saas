/**
 * Structured logging utility for F2F Manager.
 * Outputs JSON logs for easy parsing by monitoring tools (Datadog, Loki, etc.)
 */

type LogLevel = "debug" | "info" | "warn" | "error"

interface LogEntry {
  level: LogLevel
  message: string
  timestamp: string
  context?: Record<string, unknown>
  userId?: string
  organizationId?: string
  requestId?: string
  duration?: number
  error?: {
    name: string
    message: string
    stack?: string
  }
}

class Logger {
  private context: Record<string, unknown> = {}

  withContext(ctx: Record<string, unknown>): Logger {
    const child = new Logger()
    child.context = { ...this.context, ...ctx }
    return child
  }

  debug(message: string, meta?: Record<string, unknown>) {
    this.log("debug", message, meta)
  }

  info(message: string, meta?: Record<string, unknown>) {
    this.log("info", message, meta)
  }

  warn(message: string, meta?: Record<string, unknown>) {
    this.log("warn", message, meta)
  }

  error(message: string, error?: Error, meta?: Record<string, unknown>) {
    this.log("error", message, {
      ...meta,
      error: error
        ? {
            name: error.name,
            message: error.message,
            stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
          }
        : undefined,
    })
  }

  private log(level: LogLevel, message: string, meta?: Record<string, unknown>) {
    // Skip debug in production
    if (level === "debug" && process.env.NODE_ENV === "production") return

    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      ...this.context,
      ...meta,
    }

    const output = JSON.stringify(entry)

    switch (level) {
      case "error":
        console.error(output)
        break
      case "warn":
        console.warn(output)
        break
      default:
        console.log(output)
    }
  }
}

export const logger = new Logger()

/**
 * Create a request-scoped logger with user/org context.
 */
export function createRequestLogger(opts: {
  userId?: string
  organizationId?: string | null
  requestId?: string
}) {
  return logger.withContext({
    userId: opts.userId,
    organizationId: opts.organizationId || undefined,
    requestId: opts.requestId || crypto.randomUUID(),
  })
}
