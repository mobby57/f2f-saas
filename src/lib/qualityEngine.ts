export interface QualityResult {
  survivalRate: number
  risk: "HIGH" | "MEDIUM" | "LOW"
  adjustedCost: number
  monthsRetained: number
}

interface DonationMilestones {
  oneMonthAt: Date | string | null
  threeMonthAt: Date | string | null
  sixMonthAt: Date | string | null
  twelveMonthAt: Date | string | null
}

/**
 * Computes quality score for a donation based on retention milestones.
 *
 * - survivalRate: 0–1 (proportion of milestones passed)
 * - risk: HIGH (<50%), MEDIUM (50–80%), LOW (>80%)
 * - adjustedCost: cost per acquisition adjusted by quality (base 260€)
 * - monthsRetained: count of milestones achieved
 */
export function computeQuality(donation: DonationMilestones): QualityResult {
  const stages = [
    donation.oneMonthAt,
    donation.threeMonthAt,
    donation.sixMonthAt,
    donation.twelveMonthAt,
  ]

  const monthsRetained = stages.filter(Boolean).length
  const survivalRate = monthsRetained / 4

  const risk: QualityResult["risk"] =
    survivalRate < 0.5 ? "HIGH" : survivalRate < 0.8 ? "MEDIUM" : "LOW"

  // Adjusted cost: base 260€ divided by survival rate (floor 0.5 to avoid infinity)
  const adjustedCost = 260 / Math.max(0.5, survivalRate)

  return {
    survivalRate,
    risk,
    adjustedCost,
    monthsRetained,
  }
}

/**
 * Aggregate quality metrics for a set of donations.
 */
export function aggregateQuality(donations: DonationMilestones[]) {
  if (donations.length === 0) {
    return {
      avgSurvivalRate: 0,
      riskDistribution: { HIGH: 0, MEDIUM: 0, LOW: 0 },
      avgAdjustedCost: 0,
      totalDonations: 0,
    }
  }

  const results = donations.map(computeQuality)

  const avgSurvivalRate =
    results.reduce((sum, r) => sum + r.survivalRate, 0) / results.length

  const riskDistribution = { HIGH: 0, MEDIUM: 0, LOW: 0 }
  results.forEach((r) => riskDistribution[r.risk]++)

  const avgAdjustedCost =
    results.reduce((sum, r) => sum + r.adjustedCost, 0) / results.length

  return {
    avgSurvivalRate,
    riskDistribution,
    avgAdjustedCost,
    totalDonations: donations.length,
  }
}
