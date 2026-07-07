import { describe, it, expect } from "vitest"
import { logger, createRequestLogger } from "@/lib/logger"

describe("Logger", () => {
  describe("logger instance", () => {
    it("exists and has standard log methods", () => {
      expect(logger).toBeDefined()
      expect(typeof logger.info).toBe("function")
      expect(typeof logger.error).toBe("function")
      expect(typeof logger.warn).toBe("function")
      expect(typeof logger.debug).toBe("function")
      expect(typeof logger.fatal).toBe("function")
      expect(typeof logger.trace).toBe("function")
    })

    it("has child method", () => {
      expect(typeof logger.child).toBe("function")
    })

    it("can create child logger", () => {
      const child = logger.child({ module: "test" })
      expect(child).toBeDefined()
      expect(typeof child.info).toBe("function")
    })
  })

  describe("createRequestLogger", () => {
    it("creates a logger with request context", () => {
      const reqLogger = createRequestLogger({
        requestId: "req-123",
        userId: "user-456",
        organizationId: "org-789",
        method: "POST",
        path: "/api/adhesions",
      })

      expect(reqLogger).toBeDefined()
      expect(typeof reqLogger.info).toBe("function")
      expect(typeof reqLogger.error).toBe("function")
    })

    it("handles partial context", () => {
      const reqLogger = createRequestLogger({
        requestId: "req-123",
      })

      expect(reqLogger).toBeDefined()
    })

    it("handles empty context", () => {
      const reqLogger = createRequestLogger({})
      expect(reqLogger).toBeDefined()
    })
  })

  describe("log levels", () => {
    it("default level in test is debug", () => {
      // In test env (NODE_ENV !== 'production'), level should be debug
      expect(logger.level).toBe("debug")
    })
  })
})
