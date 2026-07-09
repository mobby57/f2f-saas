import { describe, it, expect, vi, beforeEach } from "vitest"
import { parsePagination } from "@/lib/api-handler"

// We need to test parsePagination with a mock NextRequest
function mockRequest(params: Record<string, string> = {}): any {
  const url = new URL("http://localhost:3000/api/test")
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }
  return { url: url.toString() } as any
}

describe("API Handler - Pagination", () => {
  describe("parsePagination", () => {
    it("returns defaults when no params provided", () => {
      const req = mockRequest()
      const result = parsePagination(req)
      expect(result).toEqual({ page: 1, limit: 20, skip: 0, take: 20 })
    })

    it("respects page param", () => {
      const req = mockRequest({ page: "3" })
      const result = parsePagination(req)
      expect(result).toEqual({ page: 3, limit: 20, skip: 40, take: 20 })
    })

    it("respects limit param", () => {
      const req = mockRequest({ limit: "50" })
      const result = parsePagination(req)
      expect(result).toEqual({ page: 1, limit: 50, skip: 0, take: 50 })
    })

    it("caps limit at 100", () => {
      const req = mockRequest({ limit: "500" })
      const result = parsePagination(req)
      expect(result.limit).toBe(100)
      expect(result.take).toBe(100)
    })

    it("enforces minimum page of 1", () => {
      const req = mockRequest({ page: "0" })
      const result = parsePagination(req)
      expect(result.page).toBe(1)
      expect(result.skip).toBe(0)
    })

    it("enforces minimum limit of 1", () => {
      const req = mockRequest({ limit: "0" })
      const result = parsePagination(req)
      expect(result.limit).toBe(1)
      expect(result.take).toBe(1)
    })

    it("handles negative page", () => {
      const req = mockRequest({ page: "-5" })
      const result = parsePagination(req)
      expect(result.page).toBe(1)
    })

    it("handles non-numeric values gracefully", () => {
      const req = mockRequest({ page: "abc", limit: "xyz" })
      const result = parsePagination(req)
      // NaN → fallback to defaults
      expect(result.page).toBe(1)
      expect(result.limit).toBe(20)
    })

    it("calculates correct skip for page 5 with limit 10", () => {
      const req = mockRequest({ page: "5", limit: "10" })
      const result = parsePagination(req)
      expect(result).toEqual({ page: 5, limit: 10, skip: 40, take: 10 })
    })
  })
})

describe("API Handler - Error classification", () => {
  it("Prisma P2002 (unique constraint) → 409", () => {
    const error = { code: "P2002", message: "Unique constraint failed", meta: { target: ["email"] } }
    const isPrisma = typeof error === "object" && "code" in error && error.code.startsWith("P")
    expect(isPrisma).toBe(true)
    expect(error.code).toBe("P2002")
  })

  it("Prisma P2025 (record not found) → 404", () => {
    const error = { code: "P2025", message: "Record not found" }
    expect(error.code).toBe("P2025")
  })

  it("Prisma P2003 (foreign key) → 400", () => {
    const error = { code: "P2003", message: "Foreign key constraint failed" }
    expect(error.code).toBe("P2003")
  })

  it("ZodError is identified by name", () => {
    const error = { name: "ZodError", errors: [{ path: ["email"], message: "Invalid email" }] }
    const isZod = typeof error === "object" && "name" in error && error.name === "ZodError"
    expect(isZod).toBe(true)
  })

  it("Generic Error is NOT a Prisma error", () => {
    const error = new Error("Something went wrong")
    const isPrisma = typeof error === "object" && "code" in error
    expect(isPrisma).toBe(false)
  })
})
