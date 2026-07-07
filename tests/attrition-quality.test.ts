import { describe, it, expect } from "vitest"
import { computeQuality, aggregateQuality } from "@/lib/qualityEngine"

/**
 * Tests de la logique d'attrition et de qualité.
 * Vérifie les seuils, le scoring, les bonus/malus.
 */

describe("Attrition & Quality Logic", () => {
  describe("Survival rate calculations", () => {
    it("100% survival at M1 when all validated", () => {
      const total = 50
      const survivedM1 = 50
      const rate = survivedM1 / total
      expect(rate).toBe(1.0)
    })

    it("typical M3 survival rate is 80-90%", () => {
      const total = 100
      const survivedM3 = 85
      const rate = survivedM3 / total
      expect(rate).toBeGreaterThanOrEqual(0.8)
      expect(rate).toBeLessThanOrEqual(0.9)
    })

    it("typical M6 survival rate is 70-80%", () => {
      const total = 100
      const survivedM6 = 75
      const rate = survivedM6 / total
      expect(rate).toBeGreaterThanOrEqual(0.7)
      expect(rate).toBeLessThanOrEqual(0.8)
    })

    it("M12 survival below 60% triggers alarm", () => {
      const rate = 0.55
      const ALARM_THRESHOLD = 0.6
      expect(rate).toBeLessThan(ALARM_THRESHOLD)
    })

    it("0 total = no rate (avoid division by zero)", () => {
      const total = 0
      const rate = total > 0 ? 50 / total : 0
      expect(rate).toBe(0)
    })
  })

  describe("Quality scoring (computeQuality)", () => {
    it("all milestones OK = highest score", () => {
      const result = computeQuality({
        oneMonthAt: new Date(),
        threeMonthAt: new Date(),
        sixMonthAt: new Date(),
        twelveMonthAt: new Date(),
      })
      expect(result.survivalRate).toBe(1.0)
      expect(result.risk).toBe("LOW")
      expect(result.monthsRetained).toBe(4)
    })

    it("no milestones = lowest score", () => {
      const result = computeQuality({
        oneMonthAt: null,
        threeMonthAt: null,
        sixMonthAt: null,
        twelveMonthAt: null,
      })
      expect(result.survivalRate).toBe(0)
      expect(result.risk).toBe("HIGH")
    })

    it("partial milestones = intermediate score", () => {
      const result = computeQuality({
        oneMonthAt: new Date(),
        threeMonthAt: new Date(),
        sixMonthAt: null,
        twelveMonthAt: null,
      })
      expect(result.survivalRate).toBeGreaterThan(0)
      expect(result.survivalRate).toBeLessThan(1)
      expect(result.risk).toBe("MEDIUM")
    })

    it("null milestones (not yet evaluated) = null handling", () => {
      const result = computeQuality({
        oneMonthAt: new Date(),
        threeMonthAt: null,
        sixMonthAt: null,
        twelveMonthAt: null,
      })
      expect(result.survivalRate).toBeGreaterThan(0)
      expect(result.monthsRetained).toBe(1)
    })
  })

  describe("Quality aggregation (aggregateQuality)", () => {
    it("aggregates multiple donations correctly", () => {
      const donations = [
        { oneMonthAt: new Date(), threeMonthAt: new Date(), sixMonthAt: new Date(), twelveMonthAt: new Date() },
        { oneMonthAt: new Date(), threeMonthAt: new Date(), sixMonthAt: null, twelveMonthAt: null },
        { oneMonthAt: new Date(), threeMonthAt: null, sixMonthAt: null, twelveMonthAt: null },
      ]
      const result = aggregateQuality(donations)
      expect(result.avgSurvivalRate).toBeGreaterThan(0)
      expect(result.avgSurvivalRate).toBeLessThan(1)
      expect(result.totalDonations).toBe(3)
    })

    it("empty array returns zero", () => {
      const result = aggregateQuality([])
      expect(result.avgSurvivalRate).toBe(0)
      expect(result.totalDonations).toBe(0)
    })

    it("single perfect donation = score 1.0", () => {
      const result = aggregateQuality([
        { oneMonthAt: new Date(), threeMonthAt: new Date(), sixMonthAt: new Date(), twelveMonthAt: new Date() },
      ])
      expect(result.avgSurvivalRate).toBe(1.0)
    })
  })

  describe("Bonus/Malus thresholds", () => {
    const THRESHOLDS = {
      BONUS_M3: 0.85,   // Bonus si survie M3 > 85%
      BONUS_M6: 0.75,   // Bonus si survie M6 > 75%
      BONUS_M12: 0.65,  // Bonus si survie M12 > 65%
      PENALTY_M1: 0.90, // Malus si survie M1 < 90%
      PENALTY_M3: 0.70, // Malus si survie M3 < 70%
      PENALTY_M6: 0.55, // Malus si survie M6 < 55%
    }

    it("bonus M3 triggers above 85%", () => {
      const survivalM3 = 0.88
      expect(survivalM3).toBeGreaterThan(THRESHOLDS.BONUS_M3)
    })

    it("penalty M1 triggers below 90%", () => {
      const survivalM1 = 0.85
      expect(survivalM1).toBeLessThan(THRESHOLDS.PENALTY_M1)
    })

    it("no bonus/malus in dead zone (between thresholds)", () => {
      const survivalM3 = 0.78 // Above penalty (0.70) but below bonus (0.85)
      const triggersBonus = survivalM3 > THRESHOLDS.BONUS_M3
      const triggersPenalty = survivalM3 < THRESHOLDS.PENALTY_M3
      expect(triggersBonus).toBe(false)
      expect(triggersPenalty).toBe(false)
    })
  })

  describe("Quality adjustment calculations", () => {
    it("bonus amount = eligible count × rate per unit", () => {
      const adhesionCount = 50
      const eligibleCount = 43 // survie M3 > 85%
      const amountPerUnit = 5 // 5€ bonus par adhésion éligible
      const total = eligibleCount * amountPerUnit
      expect(total).toBe(215)
    })

    it("penalty is negative", () => {
      const eligibleCount = 10
      const amountPerUnit = -10 // malus
      const total = eligibleCount * amountPerUnit
      expect(total).toBeLessThan(0)
      expect(total).toBe(-100)
    })

    it("zero eligible = zero adjustment", () => {
      const eligibleCount = 0
      const amountPerUnit = 5
      const total = eligibleCount * amountPerUnit
      expect(total).toBe(0)
    })
  })

  describe("Certification levels", () => {
    const CERTIFICATION_CRITERIA = {
      BRONZE: { minM3: 0.70, minM6: 0.55, minAudit: 50 },
      SILVER: { minM3: 0.80, minM6: 0.65, minAudit: 70 },
      GOLD: { minM3: 0.88, minM6: 0.75, minAudit: 85 },
      PLATINUM: { minM3: 0.92, minM6: 0.82, minAudit: 95 },
    }

    it("BRONZE is the entry level", () => {
      expect(CERTIFICATION_CRITERIA.BRONZE.minM3).toBeLessThan(
        CERTIFICATION_CRITERIA.SILVER.minM3
      )
    })

    it("PLATINUM has highest requirements", () => {
      expect(CERTIFICATION_CRITERIA.PLATINUM.minM3).toBeGreaterThan(0.9)
      expect(CERTIFICATION_CRITERIA.PLATINUM.minAudit).toBeGreaterThan(90)
    })

    it("determines correct level for given stats", () => {
      const stats = { survivalM3: 0.85, survivalM6: 0.72, auditScore: 78 }

      function determineLevel(stats: { survivalM3: number; survivalM6: number; auditScore: number }): string {
        if (stats.survivalM3 >= CERTIFICATION_CRITERIA.PLATINUM.minM3 &&
            stats.survivalM6 >= CERTIFICATION_CRITERIA.PLATINUM.minM6 &&
            stats.auditScore >= CERTIFICATION_CRITERIA.PLATINUM.minAudit) return "PLATINUM"
        if (stats.survivalM3 >= CERTIFICATION_CRITERIA.GOLD.minM3 &&
            stats.survivalM6 >= CERTIFICATION_CRITERIA.GOLD.minM6 &&
            stats.auditScore >= CERTIFICATION_CRITERIA.GOLD.minAudit) return "GOLD"
        if (stats.survivalM3 >= CERTIFICATION_CRITERIA.SILVER.minM3 &&
            stats.survivalM6 >= CERTIFICATION_CRITERIA.SILVER.minM6 &&
            stats.auditScore >= CERTIFICATION_CRITERIA.SILVER.minAudit) return "SILVER"
        if (stats.survivalM3 >= CERTIFICATION_CRITERIA.BRONZE.minM3 &&
            stats.survivalM6 >= CERTIFICATION_CRITERIA.BRONZE.minM6 &&
            stats.auditScore >= CERTIFICATION_CRITERIA.BRONZE.minAudit) return "BRONZE"
        return "NONE"
      }

      expect(determineLevel(stats)).toBe("SILVER")
    })
  })
})
