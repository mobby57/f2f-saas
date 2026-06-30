import { NextRequest, NextResponse } from "next/server"
import { OnboardingService } from "@/lib/onboarding/onboarding.service"

/**
 * GET /api/onboarding
 * Liste les onboardings en cours avec filtres.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const organizationId = searchParams.get("organizationId")
  const status = searchParams.get("status")
  const limit = parseInt(searchParams.get("limit") ?? "50")
  const offset = parseInt(searchParams.get("offset") ?? "0")

  if (!organizationId) {
    return NextResponse.json(
      { error: "organizationId is required" },
      { status: 400 }
    )
  }

  try {
    const onboardings = await OnboardingService.list(organizationId, {
      status: status ?? undefined,
      limit,
      offset,
    })

    return NextResponse.json({ data: onboardings })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    )
  }
}

/**
 * POST /api/onboarding
 * Initie un nouvel onboarding pour une adhésion validée.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { adhesionId, firstDebitDate } = body

    if (!adhesionId || !firstDebitDate) {
      return NextResponse.json(
        { error: "adhesionId and firstDebitDate are required" },
        { status: 400 }
      )
    }

    const onboarding = await OnboardingService.initiate(
      adhesionId,
      new Date(firstDebitDate)
    )

    return NextResponse.json({ data: onboarding }, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    )
  }
}
