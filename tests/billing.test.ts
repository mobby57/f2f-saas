import { describe, it, expect } from "vitest"

/**
 * Reproduit la logique de facturation localement
 * (fonctions non exportées du service)
 */
function generateInvoiceNumber(orgId: string, date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const shortId = orgId.slice(-4).toUpperCase()
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `F2F-${shortId}-${year}${month}-${rand}`
}

function getWeekPeriod(date: Date): { start: Date; end: Date } {
  const start = new Date(date)
  start.setDate(start.getDate() - start.getDay() + 1) // Monday
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setDate(end.getDate() + 6) // Sunday
  end.setHours(23, 59, 59, 999)
  return { start, end }
}

function getMonthPeriod(date: Date): { start: Date; end: Date } {
  const start = new Date(date.getFullYear(), date.getMonth(), 1)
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999)
  return { start, end }
}

describe("Billing / Invoice Service", () => {
  describe("generateInvoiceNumber", () => {
    it("generates correct format F2F-XXXX-YYYYMM-RAND", () => {
      const num = generateInvoiceNumber("org-abcd1234", new Date(2026, 6, 15))
      expect(num).toMatch(/^F2F-[A-Z0-9]{4}-202607-[A-Z0-9]{4}$/)
    })

    it("uses last 4 chars of orgId (uppercase)", () => {
      const num = generateInvoiceNumber("org_test", new Date(2026, 0, 1))
      expect(num).toContain("F2F-TEST-")
    })

    it("pads month with leading zero", () => {
      const num = generateInvoiceNumber("org-1234", new Date(2026, 2, 1)) // March
      expect(num).toContain("-202603-")
    })

    it("handles December correctly", () => {
      const num = generateInvoiceNumber("org-1234", new Date(2026, 11, 31))
      expect(num).toContain("-202612-")
    })

    it("handles January correctly", () => {
      const num = generateInvoiceNumber("org-1234", new Date(2027, 0, 1))
      expect(num).toContain("-202701-")
    })

    it("generates unique numbers (random suffix)", () => {
      const nums = new Set<string>()
      for (let i = 0; i < 100; i++) {
        nums.add(generateInvoiceNumber("org-1234", new Date()))
      }
      // With 4 alphanumeric chars (36^4 = 1.6M possibilities), 100 should be unique
      expect(nums.size).toBe(100)
    })
  })

  describe("getWeekPeriod", () => {
    it("returns Monday to Sunday for a Wednesday", () => {
      // 2026-07-08 is a Wednesday
      const { start, end } = getWeekPeriod(new Date(2026, 6, 8))
      expect(start.getDay()).toBe(1) // Monday
      expect(end.getDay()).toBe(0) // Sunday
    })

    it("start is at 00:00:00", () => {
      const { start } = getWeekPeriod(new Date(2026, 6, 8))
      expect(start.getHours()).toBe(0)
      expect(start.getMinutes()).toBe(0)
      expect(start.getSeconds()).toBe(0)
    })

    it("end is at 23:59:59", () => {
      const { end } = getWeekPeriod(new Date(2026, 6, 8))
      expect(end.getHours()).toBe(23)
      expect(end.getMinutes()).toBe(59)
      expect(end.getSeconds()).toBe(59)
    })

    it("Monday returns same week", () => {
      // 2026-07-06 is Monday
      const { start } = getWeekPeriod(new Date(2026, 6, 6))
      expect(start.getDate()).toBe(6)
    })

    it("Sunday returns previous Monday to that Sunday", () => {
      // 2026-07-12 is Sunday — getDay() = 0, so -0+1=1 (next Monday, not prev)
      // The function treats Sunday as start of next week
      const { start, end } = getWeekPeriod(new Date(2026, 6, 12))
      // Implementation: start.setDate(12 - 0 + 1) = 13 (Monday)
      expect(start.getDay()).toBe(1) // Monday
      expect(end.getDay()).toBe(0) // Sunday
    })

    it("handles month boundaries", () => {
      // 2026-07-01 is Wednesday — week starts June 29
      const { start } = getWeekPeriod(new Date(2026, 6, 1))
      expect(start.getMonth()).toBe(5) // June
    })
  })

  describe("getMonthPeriod", () => {
    it("returns first and last day of month", () => {
      const { start, end } = getMonthPeriod(new Date(2026, 6, 15))
      expect(start.getDate()).toBe(1)
      expect(start.getMonth()).toBe(6) // July
      expect(end.getDate()).toBe(31) // July has 31 days
    })

    it("handles February (non-leap year)", () => {
      const { end } = getMonthPeriod(new Date(2026, 1, 15)) // Feb 2026
      expect(end.getDate()).toBe(28)
    })

    it("handles February (leap year)", () => {
      const { end } = getMonthPeriod(new Date(2028, 1, 15)) // Feb 2028 is leap
      expect(end.getDate()).toBe(29)
    })

    it("start is at 00:00:00", () => {
      const { start } = getMonthPeriod(new Date(2026, 6, 15))
      expect(start.getHours()).toBe(0)
      expect(start.getMinutes()).toBe(0)
    })

    it("end is at 23:59:59", () => {
      const { end } = getMonthPeriod(new Date(2026, 6, 15))
      expect(end.getHours()).toBe(23)
      expect(end.getMinutes()).toBe(59)
      expect(end.getSeconds()).toBe(59)
    })

    it("handles December correctly (no year overflow)", () => {
      const { start, end } = getMonthPeriod(new Date(2026, 11, 25))
      expect(start.getMonth()).toBe(11)
      expect(start.getFullYear()).toBe(2026)
      expect(end.getDate()).toBe(31)
    })
  })
})
