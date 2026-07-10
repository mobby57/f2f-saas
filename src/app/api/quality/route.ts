import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiHandler } from "@/lib/api-handler"

export const GET = apiHandler({}, async (request, { session }) => {
  const { searchParams } = new URL(request.url)
  const campaignId = searchParams.get("campaignId")

  // Tenant isolation
  const where: Record<string, unknown> = { status: "VALIDATED" }
  if (campaignId) where.campaignId = campaignId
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

  const scored = adhesions.map((a) => {
    const milestones = [a.oneMonthOk, a.threeMonthOk, a.sixMonthOk, a.twelveMonthOk]
    const passed = milestones.filter((m) => m === true).length
    const survivalRate = passed / 4
    const risk = survivalRate < 0.5 ? "HIGH" : survivalRate < 0.75 ? "MEDIUM" : "LOW"
    const adjustedCost = 260 / Math.max(0.5, survivalRate)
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

  const totalScored = scored.length
  const avgSurvival = totalScored > 0
    ? scored.reduce((s, x) => s + x.survivalRate, 0) / totalScored
    : 0

  const riskDist: Record<string, number> = { HIGH: 0, MEDIUM: 0, LOW: 0 }
  scored.forEach((s) => riskDist[s.risk]++)

  const avgAttrition = totalScored > 0
    ? scored.reduce((s, x) => s + x.attritionScore, 0) / totalScored
    : 0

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
})

function predictAttrition(adhesion: {
  oneMonthOk: boolean | null
  threeMonthOk: boolean | null
  sixMonthOk: boolean | null
  twelveMonthOk: boolean | null
  monthlyAmount: number
}): number {
  let score = 0.5
  if (adhesion.oneMonthOk === true) score -= 0.1
  if (adhesion.oneMonthOk === false) score += 0.2
  if (adhesion.threeMonthOk === true) score -= 0.12
  if (adhesion.threeMonthOk === false) score += 0.25
  if (adhesion.sixMonthOk === true) score -= 0.15
  if (adhesion.sixMonthOk === false) score += 0.15
  if (adhesion.twelveMonthOk === true) score -= 0.13
  if (adhesion.twelveMonthOk === false) score += 0.1
  if (adhesion.monthlyAmount < 15) score += 0.08
  if (adhesion.monthlyAmount >= 25) score -= 0.05
  if (adhesion.oneMonthOk === false && adhesion.threeMonthOk === null) score += 0.1
  return Math.max(0, Math.min(1, score))
}
