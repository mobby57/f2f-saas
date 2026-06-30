import { NextRequest, NextResponse } from "next/server"
import { OnboardingService } from "@/lib/onboarding/onboarding.service"

/**
 * GET /api/onboarding/kpis
 * KPIs résumés pour le dashboard principal.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const organizationId = searchParams.get("organizationId")

  if (!organizationId) {
    return NextResponse.json(
      { error: "organizationId is required" },
      { status: 400 }
    )
  }

  try {
    const kpis = await OnboardingService.getDashboardKPIs(organizationId)
    return NextResponse.json({ data: kpis })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    )
  }
}
