import { describe, it, expect } from "vitest"
import { computeQuality, aggregateQuality } from "@/lib/qualityEngine"

// Helper: create a date N days ago
const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000)

describe("Quality Engine", () => {
  describe("computeQuality", () => {
    it("returns perfect score when all milestones passed", () => {
      const result = computeQuality({
        oneMonthAt: new Date(),
        threeMonthAt: new Date(),
        sixMonthAt: new Date(),
        twelveMonthAt: new Date(),
        createdAt: daysAgo(400),
      })
      expect(result.survivalRate).toBe(1)
      expect(result.risk).toBe("LOW")
      expect(result.adjustedCost).toBe(260)
      expect(result.monthsRetained).toBe(4)
    })

    it("returns HIGH risk when no milestones passed", () => {
      const result = computeQuality({
        oneMonthAt: null,
        threeMonthAt: null,
        sixMonthAt: null,
        twelveMonthAt: null,
        createdAt: daysAgo(400),
      })
      expect(result.survivalRate).toBe(0)
      expect(result.risk).toBe("HIGH")
      // 260 / 0.3 (floor) = 866.67
      expect(result.adjustedCost).toBeCloseTo(866.67, 1)
      expect(result.monthsRetained).toBe(0)
    })

    it("returns MEDIUM risk for M1+M3+M6 passed (6/10 = 0.6)", () => {
      const result = computeQuality({
        oneMonthAt: new Date(),
        threeMonthAt: new Date(),
        sixMonthAt: new Date(),
        twelveMonthAt: null,
        createdAt: daysAgo(400),
      })
      // (1+2+3)/10 = 0.6
      expect(result.survivalRate).toBe(0.6)
      expect(result.risk).toBe("MEDIUM")
    })

    it("returns LOW risk for only adhesion aged 60 days with M1 passed", () => {
      const result = computeQuality({
        oneMonthAt: new Date(),
        threeMonthAt: null,
        sixMonthAt: null,
        twelveMonthAt: null,
        createdAt: daysAgo(60), // Only M1 eligible
      })
      // 1/1 = 1.0 (only eligible milestone is passed)
      expect(result.survivalRate).toBe(1)
      expect(result.risk).toBe("LOW")
    })
  })

  describe("aggregateQuality", () => {
    it("returns zeros for empty array", () => {
      const result = aggregateQuality([])
      expect(result.avgSurvivalRate).toBe(0)
      expect(result.totalDonations).toBe(0)
    })

    it("correctly aggregates multiple donations", () => {
      const donations = [
        { oneMonthAt: new Date(), threeMonthAt: new Date(), sixMonthAt: new Date(), twelveMonthAt: new Date(), createdAt: daysAgo(400) },
        { oneMonthAt: null, threeMonthAt: null, sixMonthAt: null, twelveMonthAt: null, createdAt: daysAgo(400) },
      ]
      const result = aggregateQuality(donations)
      // (1.0 + 0.0) / 2 = 0.5
      expect(result.avgSurvivalRate).toBe(0.5)
      expect(result.totalDonations).toBe(2)
      expect(result.riskDistribution.LOW).toBe(1)
      expect(result.riskDistribution.HIGH).toBe(1)
    })
  })
})
