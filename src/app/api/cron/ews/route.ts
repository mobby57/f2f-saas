import { NextResponse } from "next/server"
import { runEarlyWarningSystem } from "@/lib/ews.service"
import { cronGuard } from "@/lib/cron-guard"

/**
 * GET /api/cron/ews — Early Warning System
 * 
 * À exécuter hebdomadairement (chaque lundi).
 * Analyse les tendances de chaque partenaire sur 4 semaines glissantes.
 * Génère des alertes WARNING → ESCALATION → CRITICAL avec escalade automatique.
 */
export async function GET(request: Request) {
  const denied = cronGuard(request)
  if (denied) return denied
  const reports = await runEarlyWarningSystem()

  const warnings = reports.filter((r) => r.alertLevel === "WARNING")
  const escalations = reports.filter((r) => r.alertLevel === "ESCALATION")
  const criticals = reports.filter((r) => r.alertLevel === "CRITICAL")
  const healthy = reports.filter((r) => r.alertLevel === null)

  return NextResponse.json({
    success: true,
    summary: {
      partnersEvaluated: reports.length,
      healthy: healthy.length,
      warnings: warnings.length,
      escalations: escalations.length,
      criticals: criticals.length,
    },
    alerts: reports
      .filter((r) => r.alertLevel !== null)
      .map((r) => ({
        organization: r.organizationName,
        level: r.alertLevel,
        weeksSinceFirstAlert: r.weeksSinceFirstAlert,
        indicators: r.indicators.filter((i) => i.breached).map((i) => ({
          name: i.name,
          current: i.currentValue,
          delta: i.delta,
        })),
        recommendations: r.recommendations,
      })),
    evaluatedAt: new Date().toISOString(),
  })
}
