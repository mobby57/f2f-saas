export interface QualityResult {
  survivalRate: number
  risk: "HIGH" | "MEDIUM" | "LOW"
  adjustedCost: number
  monthsRetained: number
  eligibleMilestones: number
  maturityDays: number
}

interface DonationMilestones {
  oneMonthAt: Date | string | null
  threeMonthAt: Date | string | null
  sixMonthAt: Date | string | null
  twelveMonthAt: Date | string | null
  createdAt?: Date | string | null
}

/**
 * Milestone weights — later milestones are more significant.
 * M1=1, M3=2, M6=3, M12=4 — total possible weight = 10
 */
const MILESTONE_WEIGHTS = [1, 2, 3, 4] as const
const TOTAL_WEIGHT = 10 // sum of weights

/**
 * Days after creation at which each milestone becomes eligible for measurement.
 */
const MILESTONE_ELIGIBILITY_DAYS = [30, 90, 180, 365] as const

/**
 * Computes quality score for a donation based on retention milestones.
 *
 * Time-aware: only evaluates milestones that are eligible based on adhesion age.
 * Weighted: M12 counts more than M1 in the survival calculation.
 *
 * - survivalRate: 0–1 (weighted proportion of eligible milestones passed)
 * - risk: HIGH (<50%), MEDIUM (50–80%), LOW (>80%)
 * - adjustedCost: cost per acquisition adjusted by quality (base from org config)
 * - monthsRetained: count of milestones achieved
 * - eligibleMilestones: how many milestones were evaluable (time-based)
 * - maturityDays: age of the adhesion in days
 */
export function computeQuality(
  donation: DonationMilestones,
  options: { baseCost?: number; referenceDate?: Date } = {}
): QualityResult {
  const { baseCost = 260, referenceDate = new Date() } = options

  const stages = [
    donation.oneMonthAt,
    donation.threeMonthAt,
    donation.sixMonthAt,
    donation.twelveMonthAt,
  ]

  // Calculate adhesion age in days
  const createdAt = donation.createdAt ? new Date(donation.createdAt) : null
  const maturityDays = createdAt
    ? Math.floor((referenceDate.getTime() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24))
    : 365 // If no createdAt, assume mature (backward compat)

  // Determine which milestones are eligible for evaluation based on age
  let eligibleWeight = 0
  let achievedWeight = 0
  let monthsRetained = 0
  let eligibleMilestones = 0

  for (let i = 0; i < stages.length; i++) {
    const isEligible = maturityDays >= MILESTONE_ELIGIBILITY_DAYS[i]
    if (!isEligible) continue

    eligibleMilestones++
    eligibleWeight += MILESTONE_WEIGHTS[i]

    if (stages[i]) {
      achievedWeight += MILESTONE_WEIGHTS[i]
      monthsRetained++
    }
  }

  // If no milestone is yet eligible (adhesion < 30 days), return neutral score
  if (eligibleMilestones === 0) {
    return {
      survivalRate: 1, // Not yet measurable = assume OK
      risk: "LOW",
      adjustedCost: baseCost,
      monthsRetained: 0,
      eligibleMilestones: 0,
      maturityDays,
    }
  }

  // Weighted survival rate
  const survivalRate = achievedWeight / eligibleWeight

  const risk: QualityResult["risk"] =
    survivalRate < 0.5 ? "HIGH" : survivalRate < 0.8 ? "MEDIUM" : "LOW"

  // Adjusted cost: base divided by survival rate (floor 0.3 to avoid extreme values)
  const adjustedCost = baseCost / Math.max(0.3, survivalRate)

  return {
    survivalRate,
    risk,
    adjustedCost,
    monthsRetained,
    eligibleMilestones,
    maturityDays,
  }
}

/**
 * Aggregate quality metrics for a set of donations.
 * Only includes donations with at least one eligible milestone.
 */
export function aggregateQuality(
  donations: DonationMilestones[],
  options: { baseCost?: number; referenceDate?: Date } = {}
) {
  if (donations.length === 0) {
    return {
      avgSurvivalRate: 0,
      riskDistribution: { HIGH: 0, MEDIUM: 0, LOW: 0 },
      avgAdjustedCost: 0,
      totalDonations: 0,
      measurableDonations: 0,
    }
  }

  const results = donations.map((d) => computeQuality(d, options))

  // Filter out donations that are too young to measure
  const measurable = results.filter((r) => r.eligibleMilestones > 0)

  if (measurable.length === 0) {
    return {
      avgSurvivalRate: 1,
      riskDistribution: { HIGH: 0, MEDIUM: 0, LOW: donations.length },
      avgAdjustedCost: options.baseCost ?? 260,
      totalDonations: donations.length,
      measurableDonations: 0,
    }
  }

  const avgSurvivalRate =
    measurable.reduce((sum, r) => sum + r.survivalRate, 0) / measurable.length

  const riskDistribution = { HIGH: 0, MEDIUM: 0, LOW: 0 }
  results.forEach((r) => riskDistribution[r.risk]++)

  const avgAdjustedCost =
    measurable.reduce((sum, r) => sum + r.adjustedCost, 0) / measurable.length

  return {
    avgSurvivalRate,
    riskDistribution,
    avgAdjustedCost,
    totalDonations: donations.length,
    measurableDonations: measurable.length,
  }
}
