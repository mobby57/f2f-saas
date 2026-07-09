import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { anonymizeStaleDonors, getRetentionComplianceReport, purgeOrganizationData } from "@/lib/anonymization.service"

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
export async function GET() {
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
