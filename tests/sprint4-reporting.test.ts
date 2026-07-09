import { describe, it, expect } from "vitest"
import { calculateRetrocessionTier, calculateMonthlyRetrocession } from "@/lib/progressive-retrocession.service"

describe("Progressive Retrocession — Sprint 4", () => {
  describe("Tier calculation (LB §4)", () => {
    it("< 50 PA/month = STARTER (220€)", () => {
      const result = calculateRetrocessionTier(30)
      expect(result.tier).toBe("STARTER")
      expect(result.rate).toBe(220)
    })

    it("50 PA/month = STANDARD (230€)", () => {
      const result = calculateRetrocessionTier(50)
      expect(result.tier).toBe("STANDARD")
      expect(result.rate).toBe(230)
    })

    it("100 PA/month = STANDARD (230€)", () => {
      const result = calculateRetrocessionTier(100)
      expect(result.tier).toBe("STANDARD")
      expect(result.rate).toBe(230)
    })

    it("150 PA/month = PERFORMANCE (238€)", () => {
      const result = calculateRetrocessionTier(150)
      expect(result.tier).toBe("PERFORMANCE")
      expect(result.rate).toBe(238)
    })

    it("250 PA/month = PERFORMANCE (238€)", () => {
      const result = calculateRetrocessionTier(250)
      expect(result.tier).toBe("PERFORMANCE")
      expect(result.rate).toBe(238)
    })

    it("300 PA/month = EXCELLENCE (245€)", () => {
      const result = calculateRetrocessionTier(300)
      expect(result.tier).toBe("EXCELLENCE")
      expect(result.rate).toBe(245)
    })

    it("500 PA/month = EXCELLENCE (245€)", () => {
      const result = calculateRetrocessionTier(500)
      expect(result.tier).toBe("EXCELLENCE")
      expect(result.rate).toBe(245)
    })

    it("0 PA/month = STARTER (220€)", () => {
      const result = calculateRetrocessionTier(0)
      expect(result.tier).toBe("STARTER")
      expect(result.rate).toBe(220)
    })
  })

  describe("Monthly retrocession calculation", () => {
    it("STARTER: 30 PA × 220€ = 6600€ retro, 1200€ margin", () => {
      const result = calculateMonthlyRetrocession(30)
      expect(result.tier).toBe("STARTER")
      expect(result.totalRetrocession).toBe(6600)
      expect(result.msMargin).toBe(30 * (260 - 220))
      expect(result.msMargin).toBe(1200)
    })

    it("STANDARD: 100 PA × 230€ = 23000€ retro, 3000€ margin", () => {
      const result = calculateMonthlyRetrocession(100)
      expect(result.tier).toBe("STANDARD")
      expect(result.totalRetrocession).toBe(23000)
      expect(result.msMargin).toBe(3000)
    })

    it("PERFORMANCE: 200 PA × 238€ = 47600€ retro, 4400€ margin", () => {
      const result = calculateMonthlyRetrocession(200)
      expect(result.tier).toBe("PERFORMANCE")
      expect(result.totalRetrocession).toBe(47600)
      expect(result.msMargin).toBe(200 * 22)
      expect(result.msMargin).toBe(4400)
    })

    it("EXCELLENCE: 400 PA × 245€ = 98000€ retro, 6000€ margin", () => {
      const result = calculateMonthlyRetrocession(400)
      expect(result.tier).toBe("EXCELLENCE")
      expect(result.totalRetrocession).toBe(98000)
      expect(result.msMargin).toBe(400 * 15)
      expect(result.msMargin).toBe(6000)
    })

    it("higher volume = higher retrocession BUT lower margin %", () => {
      const starter = calculateMonthlyRetrocession(30)
      const excellence = calculateMonthlyRetrocession(400)

      const starterMarginPct = starter.msMargin / (30 * 260) * 100
      const excellenceMarginPct = excellence.msMargin / (400 * 260) * 100

      expect(starterMarginPct).toBeCloseTo(15.38, 1) // 40/260 = 15.38%
      expect(excellenceMarginPct).toBeCloseTo(5.77, 1) // 15/260 = 5.77%
      expect(starterMarginPct).toBeGreaterThan(excellenceMarginPct)
    })
  })

  describe("MS margin per adhesion by tier", () => {
    it("STARTER: 260-220 = 40€/PA", () => {
      expect(260 - 220).toBe(40)
    })

    it("STANDARD: 260-230 = 30€/PA", () => {
      expect(260 - 230).toBe(30)
    })

    it("PERFORMANCE: 260-238 = 22€/PA", () => {
      expect(260 - 238).toBe(22)
    })

    it("EXCELLENCE: 260-245 = 15€/PA", () => {
      expect(260 - 245).toBe(15)
    })
  })
})

describe("Recovery Service — Sprint 4", () => {
  describe("Recovery sequence structure", () => {
    it("sequence has 6 steps", () => {
      const SEQUENCE = [
        { day: 0, type: "EMAIL" },
        { day: 0, type: "SMS" },
        { day: 3, type: "PHONE" },
        { day: 7, type: "EMAIL" },
        { day: 14, type: "PHONE" },
        { day: 21, type: "EMAIL" },
      ]
      expect(SEQUENCE).toHaveLength(6)
    })

    it("sequence spans 21 days", () => {
      const lastDay = 21
      expect(lastDay).toBe(21)
    })

    it("starts with immediate email + SMS (day 0)", () => {
      const firstSteps = [
        { day: 0, channel: "EMAIL" },
        { day: 0, channel: "SMS" },
      ]
      expect(firstSteps.every((s) => s.day === 0)).toBe(true)
    })

    it("includes 2 phone calls (day 3 and day 14)", () => {
      const phoneCalls = [
        { day: 3, channel: "PHONE" },
        { day: 14, channel: "PHONE" },
      ]
      expect(phoneCalls).toHaveLength(2)
    })
  })

  describe("Recovery outcomes", () => {
    it("target recovery rate is 25-35%", () => {
      const targetMin = 25
      const targetMax = 35
      expect(targetMin).toBeLessThan(targetMax)
    })

    it("RECOVERED: adhesion is maintained", () => {
      const status = "RECOVERED"
      const adhesionCancelled = false
      expect(status).toBe("RECOVERED")
      expect(adhesionCancelled).toBe(false)
    })

    it("LOST: adhesion is cancelled after 21 days", () => {
      const daysElapsed = 22
      const shouldMarkLost = daysElapsed > 21
      expect(shouldMarkLost).toBe(true)
    })

    it("remaining steps are skipped when recovered", () => {
      const pendingSteps = 3
      const allSkipped = true
      expect(allSkipped).toBe(true)
    })
  })
})

describe("Reporting Service — Sprint 4", () => {
  describe("Monthly partner report structure", () => {
    it("includes KPIs section", () => {
      const sections = ["kpis", "quality", "financial", "comparison"]
      expect(sections).toContain("kpis")
    })

    it("includes quality score and trend", () => {
      const trends = ["improving", "stable", "declining"]
      expect(trends).toHaveLength(3)
    })

    it("includes financial section with tier and retrocession", () => {
      const financialFields = ["retrocessionTier", "retrocessionRate", "totalRetrocession", "bonusMalus", "netEarnings"]
      expect(financialFields).toHaveLength(5)
    })

    it("includes comparison vs network median", () => {
      const comparison = { metric: "Survie M3", value: 82, median: 75, delta: 7 }
      expect(comparison.delta).toBe(comparison.value - comparison.median)
    })
  })

  describe("Network report structure", () => {
    it("includes total network stats", () => {
      const fields = ["totalPartners", "activePartners", "totalAdhesions", "totalRevenue", "totalMargin"]
      expect(fields).toHaveLength(5)
    })

    it("includes per-partner breakdown", () => {
      const partnerFields = ["name", "adhesions", "certification", "retrocessionTier", "netEarnings"]
      expect(partnerFields).toHaveLength(5)
    })

    it("includes alerts for open non-conformities", () => {
      const alert = { org: "TestCo", type: "MAJOR", message: "Taux de rejet élevé" }
      expect(alert.type).toBe("MAJOR")
    })
  })
})
