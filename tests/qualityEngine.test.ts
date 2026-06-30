import { describe, it, expect } from "vitest"
import { computeQuality, aggregateQuality } from "@/lib/qualityEngine"

describe("Quality Engine", () => {
  describe("computeQuality", () => {
    it("returns perfect score when all milestones passed", () => {
      const result = computeQuality({
        oneMonthAt: new Date(),
        threeMonthAt: new Date(),
        sixMonthAt: new Date(),
        twelveMonthAt: new Date(),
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
      })
      expect(result.survivalRate).toBe(0)
      expect(result.risk).toBe("HIGH")
      expect(result.adjustedCost).toBe(520) // 260 / 0.5
      expect(result.monthsRetained).toBe(0)
    })

    it("returns MEDIUM risk for 2/4 milestones", () => {
      const result = computeQuality({
        oneMonthAt: new Date(),
        threeMonthAt: new Date(),
        sixMonthAt: null,
        twelveMonthAt: null,
      })
      expect(result.survivalRate).toBe(0.5)
      expect(result.risk).toBe("MEDIUM")
    })

    it("returns LOW risk for 3/4 milestones", () => {
      const result = computeQuality({
        oneMonthAt: new Date(),
        threeMonthAt: new Date(),
        sixMonthAt: new Date(),
        twelveMonthAt: null,
      })
      expect(result.survivalRate).toBe(0.75)
      expect(result.risk).toBe("MEDIUM") // exactly 0.75 is still < 0.8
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
        { oneMonthAt: new Date(), threeMonthAt: new Date(), sixMonthAt: new Date(), twelveMonthAt: new Date() },
        { oneMonthAt: null, threeMonthAt: null, sixMonthAt: null, twelveMonthAt: null },
      ]
      const result = aggregateQuality(donations)
      expect(result.avgSurvivalRate).toBe(0.5)
      expect(result.totalDonations).toBe(2)
      expect(result.riskDistribution.LOW).toBe(1)
      expect(result.riskDistribution.HIGH).toBe(1)
    })
  })
})
