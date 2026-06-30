import { describe, it, expect } from "vitest"
import { computeQuality, aggregateQuality } from "@/lib/qualityEngine"

describe("computeQuality", () => {
  it("returns 0% survival when no milestones are passed", () => {
    const result = computeQuality({
      oneMonthAt: null,
      threeMonthAt: null,
      sixMonthAt: null,
      twelveMonthAt: null,
    })
    expect(result.survivalRate).toBe(0)
    expect(result.risk).toBe("HIGH")
    expect(result.monthsRetained).toBe(0)
  })

  it("returns 25% survival for 1 milestone", () => {
    const result = computeQuality({
      oneMonthAt: new Date(),
      threeMonthAt: null,
      sixMonthAt: null,
      twelveMonthAt: null,
    })
    expect(result.survivalRate).toBe(0.25)
    expect(result.risk).toBe("HIGH")
    expect(result.monthsRetained).toBe(1)
  })

  it("returns 50% survival for 2 milestones", () => {
    const result = computeQuality({
      oneMonthAt: new Date(),
      threeMonthAt: new Date(),
      sixMonthAt: null,
      twelveMonthAt: null,
    })
    expect(result.survivalRate).toBe(0.5)
    expect(result.risk).toBe("MEDIUM")
    expect(result.monthsRetained).toBe(2)
  })

  it("returns 75% survival for 3 milestones", () => {
    const result = computeQuality({
      oneMonthAt: new Date(),
      threeMonthAt: new Date(),
      sixMonthAt: new Date(),
      twelveMonthAt: null,
    })
    expect(result.survivalRate).toBe(0.75)
    expect(result.risk).toBe("MEDIUM")
    expect(result.monthsRetained).toBe(3)
  })

  it("returns 100% survival for all milestones", () => {
    const result = computeQuality({
      oneMonthAt: new Date(),
      threeMonthAt: new Date(),
      sixMonthAt: new Date(),
      twelveMonthAt: new Date(),
    })
    expect(result.survivalRate).toBe(1)
    expect(result.risk).toBe("LOW")
    expect(result.monthsRetained).toBe(4)
    expect(result.adjustedCost).toBe(260)
  })

  it("calculates adjusted cost correctly", () => {
    // 50% survival → 260 / 0.5 = 520
    const result = computeQuality({
      oneMonthAt: new Date(),
      threeMonthAt: new Date(),
      sixMonthAt: null,
      twelveMonthAt: null,
    })
    expect(result.adjustedCost).toBe(520)
  })

  it("caps adjusted cost with floor at 0.5 survival", () => {
    // 0% survival → floor 0.5 → 260 / 0.5 = 520
    const result = computeQuality({
      oneMonthAt: null,
      threeMonthAt: null,
      sixMonthAt: null,
      twelveMonthAt: null,
    })
    expect(result.adjustedCost).toBe(520)
  })

  it("accepts string dates", () => {
    const result = computeQuality({
      oneMonthAt: "2027-02-15",
      threeMonthAt: "2027-04-15",
      sixMonthAt: null,
      twelveMonthAt: null,
    })
    expect(result.survivalRate).toBe(0.5)
    expect(result.monthsRetained).toBe(2)
  })
})

describe("aggregateQuality", () => {
  it("returns zeros for empty array", () => {
    const result = aggregateQuality([])
    expect(result.avgSurvivalRate).toBe(0)
    expect(result.totalDonations).toBe(0)
    expect(result.riskDistribution).toEqual({ HIGH: 0, MEDIUM: 0, LOW: 0 })
  })

  it("correctly aggregates multiple donations", () => {
    const donations = [
      { oneMonthAt: new Date(), threeMonthAt: new Date(), sixMonthAt: new Date(), twelveMonthAt: new Date() },
      { oneMonthAt: new Date(), threeMonthAt: null, sixMonthAt: null, twelveMonthAt: null },
      { oneMonthAt: null, threeMonthAt: null, sixMonthAt: null, twelveMonthAt: null },
    ]
    const result = aggregateQuality(donations)

    expect(result.totalDonations).toBe(3)
    // (1 + 0.25 + 0) / 3 ≈ 0.4167
    expect(result.avgSurvivalRate).toBeCloseTo(0.4167, 3)
    expect(result.riskDistribution.LOW).toBe(1)
    expect(result.riskDistribution.HIGH).toBe(2)
  })

  it("correctly counts risk distribution", () => {
    const donations = [
      { oneMonthAt: new Date(), threeMonthAt: new Date(), sixMonthAt: new Date(), twelveMonthAt: new Date() }, // LOW
      { oneMonthAt: new Date(), threeMonthAt: new Date(), sixMonthAt: new Date(), twelveMonthAt: null }, // MEDIUM
      { oneMonthAt: new Date(), threeMonthAt: new Date(), sixMonthAt: null, twelveMonthAt: null }, // MEDIUM
      { oneMonthAt: null, threeMonthAt: null, sixMonthAt: null, twelveMonthAt: null }, // HIGH
    ]
    const result = aggregateQuality(donations)
    expect(result.riskDistribution).toEqual({ HIGH: 1, MEDIUM: 2, LOW: 1 })
  })
})
