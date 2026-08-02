import { NextRequest, NextResponse } from "next/server"
import { anonymizeStaleDonors } from "@/lib/anonymization.service"
import { hasValidCronSecret } from "@/lib/webhook-auth"

/**
 * GET /api/cron/anonymization — Anonymisation automatique des données > 13 mois
 *
 * À exécuter mensuellement (15 du mois).
 *
 * Conforme RGPD / CNIL :
 * - Données donateurs anonymisées après 13 mois sans interaction
 * - Données statistiques conservées (qualité, montants agrégés)
 * - Audit trail de l'opération
 */
export async function GET(request: NextRequest) {
  if (!hasValidCronSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const result = await anonymizeStaleDonors(false)

  return NextResponse.json({
    success: true,
    rgpdCompliance: {
      retentionPeriod: "13 mois",
      standard: "CNIL recommandation prospection",
    },
    result: {
      scanned: result.scanned,
      anonymized: result.anonymized,
      alreadyAnonymized: result.alreadyAnonymized,
      errors: result.errors,
    },
    executedAt: new Date().toISOString(),
  })
}
