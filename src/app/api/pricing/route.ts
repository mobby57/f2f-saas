import { NextRequest, NextResponse } from "next/server"
import { PLANS, ADDONS, simulatePricing, computeSaaSMetrics } from "@/lib/pricing"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const planId = searchParams.get("plan") || "pro"
  const monthlyAdhesions = parseInt(searchParams.get("adhesions") || "100")
  const months = parseInt(searchParams.get("months") || "12")
  const addons = searchParams.get("addons")?.split(",").filter(Boolean) || []

  const simulation = simulatePricing(planId, monthlyAdhesions, months, addons)

  // Compute SaaS metrics for a hypothetical 10-org base
  const metrics = computeSaaSMetrics(
    10,
    simulation.plan.monthlyFee,
    simulation.plan.commissionPerAdhesion * monthlyAdhesions,
    simulation.addonsMonthly
  )

  return NextResponse.json({
    plans: PLANS,
    addons: ADDONS,
    simulation,
    saasMetrics: metrics,
  })
}
