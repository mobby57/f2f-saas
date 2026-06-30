import { NextResponse } from "next/server"
import { OnboardingAutomation } from "@/lib/onboarding/automation.engine"

// GET /api/onboarding/cron
// Endpoint cron pour exécuter les étapes d'onboarding planifiées.
// Schedule: every 10 minutes
// Sécurité : vérifier le header CRON_SECRET en production.
export async function GET(request: Request) {
  // Vérifier l'authentification du cron
  const authHeader = request.headers.get("authorization")
  const cronSecret = process.env.CRON_SECRET

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const result = await OnboardingAutomation.processScheduledSteps()

    return NextResponse.json({
      success: true,
      ...result,
      executedAt: new Date().toISOString(),
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    )
  }
}
