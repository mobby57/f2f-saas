import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const organizationId = searchParams.get("organizationId")
  const campaignId = searchParams.get("campaignId")
  const period = searchParams.get("period") // "month" | "quarter" | "year"

  // Get validated adhesions for revenue calculation
  const where: Record<string, unknown> = { status: "VALIDATED" }
  if (campaignId) where.campaignId = campaignId

  const adhesions = await prisma.adhesion.findMany({
    where,
    select: {
      id: true,
      monthlyAmount: true,
      validatedAt: true,
      oneMonthOk: true,
      threeMonthOk: true,
      sixMonthOk: true,
      twelveMonthOk: true,
      campaign: {
        select: {
          name: true,
          organizationId: true,
          organization: {
            select: {
              revenuePerAdhesion: true,
              orgShare: true,
              agencyShare: true,
            },
          },
        },
      },
    },
  })

  // Filter by org if needed
  const filtered = organizationId
    ? adhesions.filter((a) => a.campaign.organizationId === organizationId)
    : adhesions

  // Calculate financials
  const totalAdhesions = filtered.length
  const defaultPricing = { revenuePerAdhesion: 260, orgShare: 230, agencyShare: 30 }

  let totalRevenue = 0
  let totalOrgCost = 0
  let totalMargin = 0
  let totalMonthlyRecurring = 0

  filtered.forEach((a) => {
    const pricing = a.campaign.organization || defaultPricing
    totalRevenue += pricing.revenuePerAdhesion
    totalOrgCost += pricing.orgShare
    totalMargin += pricing.agencyShare
    totalMonthlyRecurring += a.monthlyAmount
  })

  // Attrition-adjusted revenue (quality-weighted)
  let qualityAdjustedRevenue = 0
  filtered.forEach((a) => {
    const milestones = [a.oneMonthOk, a.threeMonthOk, a.sixMonthOk, a.twelveMonthOk]
    const passed = milestones.filter((m) => m === true).length
    const survivalRate = Math.max(0.25, passed / 4)
    const pricing = a.campaign.organization || defaultPricing
    qualityAdjustedRevenue += pricing.revenuePerAdhesion * survivalRate
  })

  // Per-campaign breakdown
  const campaignMap = new Map<string, { name: string; count: number; revenue: number; margin: number }>()
  filtered.forEach((a) => {
    const key = a.campaign.name
    const pricing = a.campaign.organization || defaultPricing
    const existing = campaignMap.get(key) || { name: key, count: 0, revenue: 0, margin: 0 }
    existing.count++
    existing.revenue += pricing.revenuePerAdhesion
    existing.margin += pricing.agencyShare
    campaignMap.set(key, existing)
  })

  return NextResponse.json({
    summary: {
      totalAdhesions,
      totalRevenue,
      totalOrgCost,
      totalMargin,
      totalMonthlyRecurring,
      qualityAdjustedRevenue,
      marginRate: totalRevenue > 0 ? (totalMargin / totalRevenue * 100).toFixed(1) + "%" : "0%",
    },
    campaigns: Array.from(campaignMap.values()),
  })
}
