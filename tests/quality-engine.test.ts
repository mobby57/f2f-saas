import { describe, it, expect } from "vitest"
import { computeQuality, aggregateQuality } from "@/lib/qualityEngine"

/**
 * Quality Engine v2 tests — weighted scoring with time-awareness.
 * 
 * Weights: M1=1, M3=2, M6=3, M12=4 (total eligible weight varies by age)
 * Time-awareness: only scores milestones the adhesion is old enough to measure.
 * 
 * For a mature adhesion (365+ days), all 4 milestones are eligible:
 *   - M1 only passed: 1/10 = 0.1
 *   - M1+M3 passed: 3/10 = 0.3
 *   - M1+M3+M6 passed: 6/10 = 0.6
 *   - All passed: 10/10 = 1.0
 */

// Helper: create a date N days ago
const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000)

describe("computeQuality", () => {
  it("returns 0% survival when no milestones are passed (mature adhesion)", () => {
    const result = computeQuality({
      oneMonthAt: null,
      threeMonthAt: null,
      sixMonthAt: null,
      twelveMonthAt: null,
      createdAt: daysAgo(400), // Mature: all milestones eligible
    })
    expect(result.survivalRate).toBe(0)
    expect(result.risk).toBe("HIGH")
    expect(result.monthsRetained).toBe(0)
    expect(result.eligibleMilestones).toBe(4)
  })

  it("returns weighted survival for 1 milestone (mature)", () => {
    const result = computeQuality({
      oneMonthAt: new Date(),
      threeMonthAt: null,
      sixMonthAt: null,
      twelveMonthAt: null,
      createdAt: daysAgo(400),
    })
    // M1 weight=1, eligible weight=10 → 1/10 = 0.1
    expect(result.survivalRate).toBe(0.1)
    expect(result.risk).toBe("HIGH")
    expect(result.monthsRetained).toBe(1)
  })

  it("returns weighted survival for 2 milestones (mature)", () => {
    const result = computeQuality({
      oneMonthAt: new Date(),
      threeMonthAt: new Date(),
      sixMonthAt: null,
      twelveMonthAt: null,
      createdAt: daysAgo(400),
    })
    // (1+2)/10 = 0.3
    expect(result.survivalRate).toBe(0.3)
    expect(result.risk).toBe("HIGH")
    expect(result.monthsRetained).toBe(2)
  })

  it("returns weighted survival for 3 milestones (mature)", () => {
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
    expect(result.monthsRetained).toBe(3)
  })

  it("returns 100% survival for all milestones", () => {
    const result = computeQuality({
      oneMonthAt: new Date(),
      threeMonthAt: new Date(),
      sixMonthAt: new Date(),
      twelveMonthAt: new Date(),
      createdAt: daysAgo(400),
    })
    expect(result.survivalRate).toBe(1)
    expect(result.risk).toBe("LOW")
    expect(result.monthsRetained).toBe(4)
    expect(result.adjustedCost).toBe(260)
  })

  it("calculates adjusted cost correctly (mature, 0 milestones)", () => {
    const result = computeQuality({
      oneMonthAt: null,
      threeMonthAt: null,
      sixMonthAt: null,
      twelveMonthAt: null,
      createdAt: daysAgo(400),
    })
    // survivalRate=0, floor=0.3, cost=260/0.3 ≈ 866.67
    expect(result.adjustedCost).toBeCloseTo(866.67, 1)
  })

  it("caps adjusted cost with floor at 0.3 survival", () => {
    const result = computeQuality({
      oneMonthAt: null,
      threeMonthAt: null,
      sixMonthAt: null,
      twelveMonthAt: null,
      createdAt: daysAgo(400),
    })
    // Max cost = 260/0.3 = 866.67 (no infinity)
    expect(result.adjustedCost).toBeLessThan(900)
    expect(result.adjustedCost).toBeGreaterThan(800)
  })

  it("accepts string dates", () => {
    const result = computeQuality({
      oneMonthAt: "2025-02-15",
      threeMonthAt: "2025-04-15",
      sixMonthAt: null,
      twelveMonthAt: null,
      createdAt: "2025-01-01",
    })
    // createdAt "2025-01-01" is ~550 days ago → all milestones eligible
    // M1+M3 passed: (1+2)/10 = 0.3
    expect(result.survivalRate).toBe(0.3)
    expect(result.monthsRetained).toBe(2)
  })

  // ─── TIME-AWARENESS TESTS ─────────────────────────────────────────────────

  it("returns neutral score for very young adhesion (<30 days)", () => {
    const result = computeQuality({
      oneMonthAt: null,
      threeMonthAt: null,
      sixMonthAt: null,
      twelveMonthAt: null,
      createdAt: daysAgo(15), // Only 15 days old
    })
    expect(result.survivalRate).toBe(1) // Not yet measurable
    expect(result.risk).toBe("LOW")
    expect(result.eligibleMilestones).toBe(0)
  })

  it("only evaluates M1 for 60-day-old adhesion", () => {
    const result = computeQuality({
      oneMonthAt: new Date(),
      threeMonthAt: null,
      sixMonthAt: null,
      twelveMonthAt: null,
      createdAt: daysAgo(60), // Only M1 eligible
    })
    // Only M1 eligible (weight=1), achieved → 1/1 = 1.0
    expect(result.survivalRate).toBe(1)
    expect(result.risk).toBe("LOW")
    expect(result.eligibleMilestones).toBe(1)
    expect(result.monthsRetained).toBe(1)
  })

  it("evaluates M1+M3 for 120-day-old adhesion", () => {
    const result = computeQuality({
      oneMonthAt: new Date(),
      threeMonthAt: null, // Failed M3
      sixMonthAt: null,
      twelveMonthAt: null,
      createdAt: daysAgo(120), // M1 and M3 eligible
    })
    // M1 achieved (weight=1), M3 failed, eligible weight = 1+2 = 3
    // Achieved weight = 1, rate = 1/3 ≈ 0.333
    expect(result.survivalRate).toBeCloseTo(0.333, 2)
    expect(result.risk).toBe("HIGH")
    expect(result.eligibleMilestones).toBe(2)
  })

  it("backward compat: no createdAt assumes mature (365 days)", () => {
    const result = computeQuality({
      oneMonthAt: new Date(),
      threeMonthAt: new Date(),
      sixMonthAt: new Date(),
      twelveMonthAt: new Date(),
    })
    // No createdAt → assumes 365 days → all eligible → all passed = 1.0
    expect(result.survivalRate).toBe(1)
    expect(result.eligibleMilestones).toBe(4)
  })

  it("supports custom baseCost", () => {
    const result = computeQuality(
      { oneMonthAt: new Date(), threeMonthAt: new Date(), sixMonthAt: new Date(), twelveMonthAt: new Date(), createdAt: daysAgo(400) },
      { baseCost: 300 }
    )
    expect(result.adjustedCost).toBe(300)
  })
})

describe("aggregateQuality", () => {
  it("returns zeros for empty array", () => {
    const result = aggregateQuality([])
    expect(result.avgSurvivalRate).toBe(0)
    expect(result.totalDonations).toBe(0)
    expect(result.riskDistribution).toEqual({ HIGH: 0, MEDIUM: 0, LOW: 0 })
  })

  it("correctly aggregates mature donations", () => {
    const donations = [
      { oneMonthAt: new Date(), threeMonthAt: new Date(), sixMonthAt: new Date(), twelveMonthAt: new Date(), createdAt: daysAgo(400) },
      { oneMonthAt: new Date(), threeMonthAt: null, sixMonthAt: null, twelveMonthAt: null, createdAt: daysAgo(400) },
      { oneMonthAt: null, threeMonthAt: null, sixMonthAt: null, twelveMonthAt: null, createdAt: daysAgo(400) },
    ]
    const result = aggregateQuality(donations)

    expect(result.totalDonations).toBe(3)
    expect(result.measurableDonations).toBe(3)
    // (1.0 + 0.1 + 0.0) / 3 = 0.3667
    expect(result.avgSurvivalRate).toBeCloseTo(0.3667, 3)
    expect(result.riskDistribution.LOW).toBe(1)
    expect(result.riskDistribution.HIGH).toBe(2)
  })

  it("excludes immature donations from averages", () => {
    const donations = [
      { oneMonthAt: new Date(), threeMonthAt: new Date(), sixMonthAt: new Date(), twelveMonthAt: new Date(), createdAt: daysAgo(400) },
      { oneMonthAt: null, threeMonthAt: null, sixMonthAt: null, twelveMonthAt: null, createdAt: daysAgo(10) }, // Too young
    ]
    const result = aggregateQuality(donations)
    expect(result.totalDonations).toBe(2)
    expect(result.measurableDonations).toBe(1)
    expect(result.avgSurvivalRate).toBe(1) // Only the mature one counts
  })

  it("correctly counts risk distribution", () => {
    const donations = [
      { oneMonthAt: new Date(), threeMonthAt: new Date(), sixMonthAt: new Date(), twelveMonthAt: new Date(), createdAt: daysAgo(400) }, // LOW (1.0)
      { oneMonthAt: new Date(), threeMonthAt: new Date(), sixMonthAt: new Date(), twelveMonthAt: null, createdAt: daysAgo(400) }, // MEDIUM (0.6)
      { oneMonthAt: new Date(), threeMonthAt: new Date(), sixMonthAt: null, twelveMonthAt: null, createdAt: daysAgo(400) }, // HIGH (0.3)
      { oneMonthAt: null, threeMonthAt: null, sixMonthAt: null, twelveMonthAt: null, createdAt: daysAgo(400) }, // HIGH (0)
    ]
    const result = aggregateQuality(donations)
    expect(result.riskDistribution).toEqual({ HIGH: 2, MEDIUM: 1, LOW: 1 })
  })
})
