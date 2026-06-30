import { NextRequest, NextResponse } from "next/server"
import { OnboardingService } from "@/lib/onboarding/onboarding.service"

interface RouteParams {
  params: Promise<{ id: string }>
}

/**
 * GET /api/onboarding/[id]
 * Récupère le détail d'un onboarding.
 */
export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params

  try {
    const detail = await OnboardingService.getDetail(id)
    return NextResponse.json({ data: detail })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Not found" },
      { status: 404 }
    )
  }
}

/**
 * PATCH /api/onboarding/[id]
 * Met à jour un onboarding (appel bienvenue, changement de statut, etc.)
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params

  try {
    const body = await request.json()
    const { action } = body

    switch (action) {
      case "welcome_call": {
        const { result, notes } = body
        if (!result) {
          return NextResponse.json(
            { error: "result is required for welcome_call action" },
            { status: 400 }
          )
        }
        const updated = await OnboardingService.recordWelcomeCall(id, result, notes)
        return NextResponse.json({ data: updated })
      }

      case "mark_kit_sent": {
        const updated = await OnboardingService.markKitSent(id)
        return NextResponse.json({ data: updated })
      }

      case "mark_reminder_sent": {
        const updated = await OnboardingService.markReminderSent(id)
        return NextResponse.json({ data: updated })
      }

      case "record_first_debit": {
        const { result } = body
        if (!result) {
          return NextResponse.json(
            { error: "result is required for record_first_debit action" },
            { status: 400 }
          )
        }
        const updated = await OnboardingService.recordFirstDebit(id, result)
        return NextResponse.json({ data: updated })
      }

      case "mark_recovered": {
        const updated = await OnboardingService.markRecovered(id)
        return NextResponse.json({ data: updated })
      }

      case "mark_lost": {
        const updated = await OnboardingService.markLost(id)
        return NextResponse.json({ data: updated })
      }

      default:
        return NextResponse.json(
          { error: `Unknown action: ${action}` },
          { status: 400 }
        )
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    )
  }
}
