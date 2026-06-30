import { describe, it, expect } from "vitest"
import { simulateMarge, SCENARIOS } from "@/lib/margeSimulation"

describe("Marge Simulation", () => {
  describe("simulateMarge", () => {
    it("calculates positive margin for optimistic scenario", () => {
      const result = simulateMarge(SCENARIOS.optimiste)
      expect(result.netMarginPerAdhesion).toBeGreaterThan(0)
      expect(result.monthlyNetMargin).toBeGreaterThan(0)
      expect(result.totalNetMargin).toBeGreaterThan(0)
    })

    it("revenue per adhesion matches input", () => {
      const result = simulateMarge(SCENARIOS.optimiste)
      expect(result.revenuePerAdhesion).toBe(260)
    })

    it("direct cost is derived from recruiter cost / productivity", () => {
      const input = SCENARIOS.optimiste
      const result = simulateMarge(input)
      const expected = (input.costPerRecruiter + input.teamOverheadPerDay) / input.adhesionsPerRecruiterPerDay
      expect(result.directCostPerAdhesion).toBeCloseTo(expected, 2)
    })

    it("break-even is a positive integer", () => {
      const result = simulateMarge(SCENARIOS.optimiste)
      expect(result.breakEvenAdhesions).toBeGreaterThan(0)
      expect(Number.isInteger(result.breakEvenAdhesions)).toBe(true)
    })

    it("stressed scenario has higher risk", () => {
      const optimiste = simulateMarge(SCENARIOS.optimiste)
      const stresse = simulateMarge(SCENARIOS.stresse)
      expect(stresse.marginRate).toBeLessThan(optimiste.marginRate)
    })

    it("margin rate is between -100 and 100", () => {
      Object.values(SCENARIOS).forEach((input) => {
        const result = simulateMarge(input)
        expect(result.marginRate).toBeGreaterThan(-100)
        expect(result.marginRate).toBeLessThan(100)
      })
    })

    it("total = monthly * months", () => {
      const result = simulateMarge(SCENARIOS.conservateur)
      expect(result.totalRevenue).toBeCloseTo(result.monthlyRevenue * SCENARIOS.conservateur.months, 0)
    })
  })

  describe("SCENARIOS", () => {
    it("has 3 scenarios", () => {
      expect(Object.keys(SCENARIOS)).toHaveLength(3)
    })

    it("all scenarios have 12 months", () => {
      Object.values(SCENARIOS).forEach((s) => {
        expect(s.months).toBe(12)
      })
    })
  })
})
