import { NextResponse } from "next/server"
import { autoDetectNonConformities, checkAndEscalateNCs } from "@/lib/non-conformity.service"
import { cronGuard } from "@/lib/cron-guard"

/**
 * GET /api/cron/non-conformities — Détection et escalade des non-conformités
 * 
 * À exécuter quotidiennement.
 * 
 * Actions :
 * 1. Détecte automatiquement les non-conformités (taux rejet, saisie tardive)
 * 2. Escalade les NC dont le SLA est dépassé (MINOR→MAJOR→SEVERE→CRITICAL)
 * 3. Suspend les attributions si escalade vers CRITICAL
 */
export async function GET(request: Request) {
  const denied = cronGuard(request)
  if (denied) return denied
  // 1. Détection automatique
  const detected = await autoDetectNonConformities()

  // 2. Escalade des NC en retard
  const escalation = await checkAndEscalateNCs()

  return NextResponse.json({
    success: true,
    detection: {
      newNonConformities: detected,
    },
    escalation: {
      checked: escalation.checked,
      escalated: escalation.escalated,
      details: escalation.details,
    },
    processedAt: new Date().toISOString(),
  })
}
