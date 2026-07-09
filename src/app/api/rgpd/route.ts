import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { anonymizeStaleDonors, getRetentionComplianceReport, purgeOrganizationData } from "@/lib/anonymization.service"

/**
 * GET /api/rgpd — Rapport de conformité RGPD (données de rétention)
 * POST /api/rgpd — Actions manuelles (dry-run, purge org)
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const report = await getRetentionComplianceReport()

  return NextResponse.json({
    ...report,
    rules: {
      donorData: "13 mois après dernière interaction → anonymisation",
      userData: "Durée contrat + 3 ans → suppression",
      billingData: "10 ans (obligation légale) → conservation",
      logs: "12 mois → suppression",
      postContract: "30 jours export + 90 jours suppression totale",
    },
  })
}

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const body = await request.json()

  switch (body.action) {
    case "dry_run": {
      // Voir ce qui SERAIT anonymisé sans le faire
      const result = await anonymizeStaleDonors(true)
      return NextResponse.json({
        mode: "dry_run",
        wouldAnonymize: result.anonymized,
        details: result.details.slice(0, 10),
      })
    }

    case "anonymize_now": {
      // Exécuter l'anonymisation immédiatement
      const result = await anonymizeStaleDonors(false)
      return NextResponse.json({ mode: "executed", ...result })
    }

    case "purge_organization": {
      // Purger les données d'une org post-contrat (DPA §11)
      if (!body.organizationId) {
        return NextResponse.json({ error: "organizationId requis" }, { status: 400 })
      }
      // Double confirmation requise
      if (body.confirm !== "PURGE_CONFIRMED") {
        return NextResponse.json({
          error: "Confirmation requise : { confirm: 'PURGE_CONFIRMED' }",
          warning: "Cette action est IRRÉVERSIBLE. Toutes les données nominatives seront supprimées.",
        }, { status: 400 })
      }
      const result = await purgeOrganizationData(body.organizationId)
      return NextResponse.json({ mode: "purged", ...result })
    }

    default:
      return NextResponse.json({ error: "Action inconnue (dry_run, anonymize_now, purge_organization)" }, { status: 400 })
  }
}
