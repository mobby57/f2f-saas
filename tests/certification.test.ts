import { describe, it, expect } from "vitest"
import {
  evaluateCertification,
  calculateMonthlyAdjustments,
  CERTIFICATION_CRITERIA,
  BONUS_RULES,
  PENALTY_RULES,
  getCertificationLabel,
  getCertificationColor,
} from "../src/lib/certification.service"

describe("Certification Service", () => {
  describe("CERTIFICATION_CRITERIA", () => {
    it("has 4 levels", () => {
      expect(CERTIFICATION_CRITERIA).toHaveLength(4)
    })

    it("levels are in ascending order of difficulty", () => {
      const levels = CERTIFICATION_CRITERIA.map((c) => c.level)
      expect(levels).toEqual(["BRONZE", "SILVER", "GOLD", "PLATINUM"])
    })

    it("minMonths increase with level", () => {
      const months = CERTIFICATION_CRITERIA.map((c) => c.minMonths)
      for (let i = 1; i < months.length; i++) {
        expect(months[i]).toBeGreaterThan(months[i - 1])
      }
    })
  })

  describe("evaluateCertification", () => {
    it("returns BRONZE for a new partner with minimal metrics", () => {
      const result = evaluateCertification({
        organizationId: "org1",
        monthsInNetwork: 3,
        survivalM3: 0.72,
        survivalM6: null,
        survivalM12: null,
        complianceRate: 0.92,
        auditScore: null,
        currentLevel: "BRONZE",
      })
      expect(result.recommendedLevel).toBe("BRONZE")
    })

    it("returns SILVER for a partner meeting Silver criteria", () => {
      const result = evaluateCertification({
        organizationId: "org1",
        monthsInNetwork: 8,
        survivalM3: 0.80,
        survivalM6: 0.70,
        survivalM12: null,
        complianceRate: 0.96,
        auditScore: 65,
        currentLevel: "BRONZE",
      })
      expect(result.recommendedLevel).toBe("SILVER")
      expect(result.eligible).toBe(true)
    })

    it("returns GOLD for a partner meeting Gold criteria", () => {
      const result = evaluateCertification({
        organizationId: "org1",
        monthsInNetwork: 14,
        survivalM3: 0.85,
        survivalM6: 0.78,
        survivalM12: 0.65,
        complianceRate: 0.98,
        auditScore: 80,
        currentLevel: "SILVER",
      })
      expect(result.recommendedLevel).toBe("GOLD")
      expect(result.eligible).toBe(true)
    })

    it("returns PLATINUM for an excellent long-standing partner", () => {
      const result = evaluateCertification({
        organizationId: "org1",
        monthsInNetwork: 30,
        survivalM3: 0.90,
        survivalM6: 0.82,
        survivalM12: 0.70,
        complianceRate: 0.99,
        auditScore: 90,
        currentLevel: "GOLD",
      })
      expect(result.recommendedLevel).toBe("PLATINUM")
    })

    it("reports missing criteria for next level", () => {
      const result = evaluateCertification({
        organizationId: "org1",
        monthsInNetwork: 4,
        survivalM3: 0.72,
        survivalM6: 0.60,
        survivalM12: null,
        complianceRate: 0.92,
        auditScore: 50,
        currentLevel: "BRONZE",
      })
      expect(result.missingCriteria.length).toBeGreaterThan(0)
    })

    it("does not recommend downgrade (eligible=false when already at level)", () => {
      const result = evaluateCertification({
        organizationId: "org1",
        monthsInNetwork: 6,
        survivalM3: 0.75,
        survivalM6: 0.65,
        survivalM12: null,
        complianceRate: 0.93,
        auditScore: 55,
        currentLevel: "SILVER",
      })
      // May recommend BRONZE but eligible should be false (can't go down)
      expect(result.eligible).toBe(false)
    })
  })

  describe("calculateMonthlyAdjustments", () => {
    it("returns bonus when survival exceeds thresholds", () => {
      const result = calculateMonthlyAdjustments({
        organizationId: "org1",
        period: "2026-07",
        totalAdhesions: 100,
        survivalM3: 0.90,
        survivalM6: 0.80,
        survivalM12: 0.70,
        attritionM1: 0.08,
        attritionM3: 0.18,
        attritionM6: 0.28,
      })
      expect(result.bonuses.length).toBe(3) // All 3 bonus rules triggered
      expect(result.netAmount).toBeGreaterThan(0)
    })

    it("calculates correct bonus amounts", () => {
      const result = calculateMonthlyAdjustments({
        organizationId: "org1",
        period: "2026-07",
        totalAdhesions: 100,
        survivalM3: 0.90,
        survivalM6: null,
        survivalM12: null,
        attritionM1: null,
        attritionM3: null,
        attritionM6: null,
      })
      // Only M3 bonus: 100 adhesions × 10€ = 1000€
      expect(result.bonuses).toHaveLength(1)
      expect(result.bonuses[0].totalAmount).toBe(1000)
    })

    it("returns penalties when attrition exceeds thresholds", () => {
      const result = calculateMonthlyAdjustments({
        organizationId: "org1",
        period: "2026-07",
        totalAdhesions: 100,
        survivalM3: 0.60,
        survivalM6: 0.50,
        survivalM12: null,
        attritionM1: 0.20,
        attritionM3: 0.35,
        attritionM6: 0.45,
      })
      expect(result.penalties.length).toBeGreaterThan(0)
      expect(result.netAmount).toBeLessThan(0)
    })

    it("penalty only applies to excess adhesions", () => {
      const result = calculateMonthlyAdjustments({
        organizationId: "org1",
        period: "2026-07",
        totalAdhesions: 100,
        survivalM3: null,
        survivalM6: null,
        survivalM12: null,
        attritionM1: 0.20, // 5% excess over 15% threshold
        attritionM3: null,
        attritionM6: null,
      })
      expect(result.penalties).toHaveLength(1)
      // 5% excess × 100 = ~5-6 adhesions (ceil), penalty only on excess
      expect(result.penalties[0].eligibleCount).toBeGreaterThanOrEqual(5)
      expect(result.penalties[0].eligibleCount).toBeLessThanOrEqual(6)
      expect(result.penalties[0].totalAmount).toBeLessThan(0)
      expect(result.penalties[0].amountPerUnit).toBe(20)
    })

    it("returns no adjustments when metrics are average", () => {
      const result = calculateMonthlyAdjustments({
        organizationId: "org1",
        period: "2026-07",
        totalAdhesions: 100,
        survivalM3: 0.80, // Below 85% bonus threshold
        survivalM6: 0.70, // Below 75% bonus threshold
        survivalM12: null,
        attritionM1: 0.12, // Below 15% penalty threshold
        attritionM3: 0.22, // Below 25% penalty threshold
        attritionM6: 0.30, // Below 35% penalty threshold
      })
      expect(result.bonuses).toHaveLength(0)
      expect(result.penalties).toHaveLength(0)
      expect(result.netAmount).toBe(0)
    })

    it("handles null metrics gracefully", () => {
      const result = calculateMonthlyAdjustments({
        organizationId: "org1",
        period: "2026-07",
        totalAdhesions: 100,
        survivalM3: null,
        survivalM6: null,
        survivalM12: null,
        attritionM1: null,
        attritionM3: null,
        attritionM6: null,
      })
      expect(result.bonuses).toHaveLength(0)
      expect(result.penalties).toHaveLength(0)
      expect(result.netAmount).toBe(0)
    })
  })

  describe("BONUS_RULES", () => {
    it("has 3 rules (M3, M6, M12)", () => {
      expect(BONUS_RULES).toHaveLength(3)
    })

    it("amounts increase with milestone", () => {
      const amounts = BONUS_RULES.map((r) => r.amountPerAdhesion)
      expect(amounts[0]).toBeLessThan(amounts[1])
      expect(amounts[1]).toBeLessThan(amounts[2])
    })
  })

  describe("PENALTY_RULES", () => {
    it("has 3 rules (M1, M3, M6)", () => {
      expect(PENALTY_RULES).toHaveLength(3)
    })

    it("amounts increase with milestone", () => {
      const amounts = PENALTY_RULES.map((r) => r.amountPerAdhesion)
      expect(amounts[0]).toBeLessThan(amounts[1])
      expect(amounts[1]).toBeLessThan(amounts[2])
    })
  })

  describe("helpers", () => {
    it("getCertificationLabel returns correct labels", () => {
      expect(getCertificationLabel("BRONZE")).toBe("Bronze")
      expect(getCertificationLabel("PLATINUM")).toBe("Platinum")
    })

    it("getCertificationColor returns hex colors", () => {
      expect(getCertificationColor("GOLD")).toMatch(/^#[0-9A-Fa-f]{6}$/)
      expect(getCertificationColor("SILVER")).toMatch(/^#[0-9A-Fa-f]{6}$/)
    })
  })
})
