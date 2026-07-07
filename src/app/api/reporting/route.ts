import { NextRequest, NextResponse } from "next/server"
import {
  calculateRecruitmentHours,
  calculatePreAttrition,
  calculateAgeDemographics,
  median,
  GREENPEACE_THRESHOLDS,
} from "@/lib/missionReporting.service"

/**
 * GET /api/reporting
 *
 * Reporting par mission conforme aux exigences CDC ONG.
 *
 * Query params:
 * - action: "mission-kpis" | "weekly" | "thresholds"
 * - missionId (for mission-kpis)
 * - campaignId (for weekly)
 * - week (ISO week number, for weekly)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get("action") || "thresholds"

  if (action === "thresholds") {
    return NextResponse.json({
      greenpeace: GREENPEACE_THRESHOLDS,
      helpers: {
        calculateRecruitmentHours: "Calcule les heures depuis les check-in/out",
        calculatePreAttrition: "Ratio signatures vs 1ers prélèvements",
        calculateAgeDemographics: "Moyenne, médiane, tranches d'âge",
        median: "Calcul de médiane",
      },
    })
  }

  // Pour les autres actions, on aurait besoin de la DB
  // Ici on expose les fonctions utilitaires pour la démo
  if (action === "demo") {
    const demoCheckins = [
      { checkInAt: "2026-07-01T09:00:00Z", checkOutAt: "2026-07-01T17:00:00Z" },
      { checkInAt: "2026-07-01T09:30:00Z", checkOutAt: "2026-07-01T16:30:00Z" },
      { checkInAt: "2026-07-01T10:00:00Z", checkOutAt: "2026-07-01T17:30:00Z" },
    ]

    const demoAges = [22, 35, 42, 28, 55, 19, 63, 31, 24, 45, 38, 67, 21, 52, 29]

    const hours = calculateRecruitmentHours(demoCheckins)
    const preAttrition = calculatePreAttrition(15, 13)
    const demographics = calculateAgeDemographics(demoAges)
    const medianDonation = median([10, 12, 15, 10, 20, 15, 10, 12])

    return NextResponse.json({
      demo: true,
      hours,
      preAttrition,
      demographics,
      medianDonation,
      thresholds: GREENPEACE_THRESHOLDS,
    })
  }

  return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 })
}
