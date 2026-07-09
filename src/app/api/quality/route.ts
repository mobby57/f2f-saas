import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const campaignId = searchParams.get("campaignId")

  // Tenant isolation: scope to user's organization
  const where: Record<string, unknown> = { status: "VALIDATED" }
  if (campaignId) {
    where.campaignId = campaignId
  }
  if (session.role !== "ADMIN") {
    where.campaign = { organizationId: session.organizationId }
  }

  const adhesions = await prisma.adhesion.findMany({
    where,
    select: {
      id: true,
      oneMonthOk: true,
      threeMonthOk: true,
      sixMonthOk: true,
      twelveMonthOk: true,
      monthlyAmount: true,
      recruiterId: true,
      recruiter: { select: { name: true } },
      campaign: { select: { name: true } },
    },
  })

  // Compute quality metrics
  const scored = adhesions.map((a) => {
    const milestones = [a.oneMonthOk, a.threeMonthOk, a.sixMonthOk, a.twelveMonthOk]
    const passed = milestones.filter((m) => m === true).length
    const survivalRate = passed / 4
    const risk = survivalRate < 0.5 ? "HIGH" : survivalRate < 0.75 ? "MEDIUM" : "LOW"
    const adjustedCost = 260 / Math.max(0.5, survivalRate)

    // Attrition prediction (simple logistic model)
    const attritionScore = predictAttrition(a)

    return {
      id: a.id,
      recruiter: a.recruiter.name,
      campaign: a.campaign.name,
      monthlyAmount: a.monthlyAmount,
      milestones: {
        oneMonth: a.oneMonthOk,
        threeMonth: a.threeMonthOk,
        sixMonth: a.sixMonthOk,
        twelveMonth: a.twelveMonthOk,
      },
      survivalRate,
      risk,
      adjustedCost,
      attritionScore,
    }
  })

  // Aggregate
  const totalScored = scored.length
  const avgSurvival = totalScored > 0
    ? scored.reduce((s, x) => s + x.survivalRate, 0) / totalScored
    : 0

  const riskDist: Record<string, number> = { HIGH: 0, MEDIUM: 0, LOW: 0 }
  scored.forEach((s) => riskDist[s.risk]++)

  const avgAttrition = totalScored > 0
    ? scored.reduce((s, x) => s + x.attritionScore, 0) / totalScored
    : 0

  // Per-recruiter performance
  const recruiterMap = new Map<string, { name: string; count: number; totalSurvival: number }>()
  scored.forEach((s) => {
    const existing = recruiterMap.get(s.recruiter) || { name: s.recruiter, count: 0, totalSurvival: 0 }
    existing.count++
    existing.totalSurvival += s.survivalRate
    recruiterMap.set(s.recruiter, existing)
  })

  const recruiterPerformance = Array.from(recruiterMap.values()).map((r) => ({
    name: r.name,
    adhesions: r.count,
    avgSurvivalRate: r.totalSurvival / r.count,
  })).sort((a, b) => b.avgSurvivalRate - a.avgSurvivalRate)

  return NextResponse.json({
    summary: {
      totalAdhesions: totalScored,
      avgSurvivalRate: avgSurvival,
      riskDistribution: riskDist,
      avgAttritionScore: avgAttrition,
    },
    recruiterPerformance,
    adhesions: scored,
  })
}

/**
 * Simple logistic attrition prediction model.
 * Returns a score 0–1 where higher = more likely to churn.
 *
 * Features:
 * - milestone progression (negative = good)
 * - monthly amount (lower amounts = higher churn)
 * - pattern detection (early failure signals)
 */
function predictAttrition(adhesion: {
  oneMonthOk: boolean | null
  threeMonthOk: boolean | null
  sixMonthOk: boolean | null
  twelveMonthOk: boolean | null
  monthlyAmount: number
}): number {
  let score = 0.5 // baseline

  // Milestone progression (each passed milestone reduces risk)
  if (adhesion.oneMonthOk === true) score -= 0.1
  if (adhesion.oneMonthOk === false) score += 0.2
  if (adhesion.threeMonthOk === true) score -= 0.12
  if (adhesion.threeMonthOk === false) score += 0.25
  if (adhesion.sixMonthOk === true) score -= 0.15
  if (adhesion.sixMonthOk === false) score += 0.15
  if (adhesion.twelveMonthOk === true) score -= 0.13
  if (adhesion.twelveMonthOk === false) score += 0.1

  // Amount factor (< 15€ = higher risk)
  if (adhesion.monthlyAmount < 15) score += 0.08
  if (adhesion.monthlyAmount >= 25) score -= 0.05

  // Early failure pattern (1M fail = strong signal)
  if (adhesion.oneMonthOk === false && adhesion.threeMonthOk === null) {
    score += 0.1 // likely already lost
  }

  return Math.max(0, Math.min(1, score))
}
