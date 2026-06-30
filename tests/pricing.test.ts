import { describe, it, expect } from "vitest"
import { PLANS, simulatePricing, computeSaaSMetrics } from "@/lib/pricing"

describe("Pricing Engine", () => {
  describe("PLANS", () => {
    it("has 3 plans", () => {
      expect(PLANS).toHaveLength(3)
    })

    it("plans have increasing monthly fees", () => {
      expect(PLANS[0].monthlyFee).toBeLessThan(PLANS[1].monthlyFee)
      expect(PLANS[1].monthlyFee).toBeLessThan(PLANS[2].monthlyFee)
    })

    it("plans have decreasing commission per adhesion", () => {
      expect(PLANS[0].commissionPerAdhesion).toBeGreaterThan(PLANS[1].commissionPerAdhesion)
      expect(PLANS[1].commissionPerAdhesion).toBeGreaterThan(PLANS[2].commissionPerAdhesion)
    })
  })

  describe("simulatePricing", () => {
    it("calculates correct revenue for Pro plan", () => {
      const sim = simulatePricing("pro", 100, 12)
      expect(sim.totalRevenueSaaS).toBe(499 * 12)
      expect(sim.totalRevenueCommissions).toBe(3 * 100 * 12)
      expect(sim.totalRevenue).toBe(499 * 12 + 3 * 100 * 12)
    })

    it("includes addons in calculation", () => {
      const without = simulatePricing("pro", 100, 12)
      const withAddon = simulatePricing("pro", 100, 12, ["quality_engine"])
      expect(withAddon.totalRevenueSaaS).toBeGreaterThan(without.totalRevenueSaaS)
      expect(withAddon.addonsMonthly).toBe(149)
    })

    it("throws for unknown plan", () => {
      expect(() => simulatePricing("unknown", 100, 12)).toThrow()
    })
  })

  describe("computeSaaSMetrics", () => {
    it("calculates correct MRR", () => {
      const metrics = computeSaaSMetrics(10, 500, 300, 150)
      expect(metrics.mrr).toBe(10 * (500 + 300 + 150))
      expect(metrics.arr).toBe(metrics.mrr * 12)
    })

    it("calculates LTV/CAC ratio", () => {
      const metrics = computeSaaSMetrics(10, 500, 300, 150, 2000)
      expect(metrics.ltv).toBe(metrics.arpu * 24)
      expect(metrics.ltvCacRatio).toBe(metrics.ltv / 2000)
    })

    it("calculates payback period", () => {
      const metrics = computeSaaSMetrics(5, 499, 300, 0, 1000)
      expect(metrics.paybackMonths).toBeCloseTo(1000 / metrics.arpu, 5)
    })
  })
})
