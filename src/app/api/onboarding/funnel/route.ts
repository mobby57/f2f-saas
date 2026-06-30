import { NextRequest, NextResponse } from "next/server"
import { OnboardingService } from "@/lib/onboarding/onboarding.service"

/**
 * GET /api/onboarding/funnel
 * Récupère les métriques du funnel d'onboarding.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const organizationId = searchParams.get("organizationId")
  const startDate = searchParams.get("startDate")
  const endDate = searchParams.get("endDate")

  if (!organizationId) {
    return NextResponse.json(
      { error: "organizationId is required" },
      { status: 400 }
    )
  }

  try {
    const period =
      startDate && endDate
        ? { start: new Date(startDate), end: new Date(endDate) }
        : undefined

    const funnel = await OnboardingService.getFunnel(organizationId, period)

    return NextResponse.json({ data: funnel })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    )
  }
}
