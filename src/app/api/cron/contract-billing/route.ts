import { NextResponse } from "next/server"
import { generateAllContractsBilling } from "@/lib/billing/contract-billing.service"
import { NetworkNotifications } from "@/lib/notifications.service"
import { cronGuard } from "@/lib/cron-guard"

/**
 * GET /api/cron/contract-billing — Facturation mensuelle de tous les contrats actifs
 * 
 * À exécuter le 1er de chaque mois.
 * Génère :
 * - 1 facture CLIENT par contrat (MS Conseil → ONG)
 * - N factures AGENCY (MS Conseil → PME partenaires)
 * 
 * Puis notifie chaque PME de sa rétrocession.
 */
export async function GET(request: Request) {
  const denied = cronGuard(request)
  if (denied) return denied
  // Mois précédent (on facture M-1)
  const now = new Date()
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)

  const result = await generateAllContractsBilling(lastMonth)

  // Notifier les PME
  for (const contractResult of result.results) {
    for (const agencyInv of contractResult.agencyInvoices) {
      try {
        await NetworkNotifications.invoiceIssued({
          organizationId: agencyInv.orgName, // TODO: utiliser l'ID correct
          invoiceNumber: agencyInv.number,
          amount: agencyInv.total,
          type: "retrocession",
        })
      } catch {
        // Non bloquant
      }
    }
  }

  return NextResponse.json({
    success: true,
    period: `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, "0")}`,
    contractsProcessed: result.contractsProcessed,
    totalMargin: result.totalMargin,
    summary: result.results.map((r) => r.summary),
    generatedAt: new Date().toISOString(),
  })
}
