import { NextResponse } from "next/server"
import { processAllBonusMalus, approveAdjustments } from "@/lib/bonus-malus.service"
import { cronGuard } from "@/lib/cron-guard"

/**
 * GET /api/cron/bonus-malus — Calcul mensuel des bonus et malus qualité
 * 
 * À exécuter le 5 de chaque mois (après clôture du mois précédent).
 * 
 * Workflow :
 * 1. Calcule les bonus/malus pour chaque partenaire actif
 * 2. Crée les QualityAdjustment en statut CALCULATED
 * 3. Notifie chaque partenaire
 * 4. Approuve automatiquement les ajustements du mois M-2 (>15 jours sans contestation)
 */
export async function GET(request: Request) {
  const denied = cronGuard(request)
  if (denied) return denied
  // Mois précédent (on évalue M-1)
  const now = new Date()
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const lastMonthPeriod = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, "0")}`

  // 1. Calculer les bonus/malus du mois précédent
  const result = await processAllBonusMalus(lastMonth)

  // 2. Approuver les ajustements de M-2 (>15 jours)
  const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1)
  const twoMonthsPeriod = `${twoMonthsAgo.getFullYear()}-${String(twoMonthsAgo.getMonth() + 1).padStart(2, "0")}`
  const approved = await approveAdjustments(twoMonthsPeriod)

  // Stats
  const totalBonus = result.results.reduce((s, r) => s + r.bonuses.reduce((b, x) => b + x.totalAmount, 0), 0)
  const totalMalus = result.results.reduce((s, r) => s + r.maluses.reduce((m, x) => m + x.totalAmount, 0), 0)

  return NextResponse.json({
    success: true,
    period: lastMonthPeriod,
    processed: result.processed,
    totalBonus,
    totalMalus,
    netImpact: totalBonus + totalMalus,
    approvedFromPreviousMonth: approved,
    results: result.results.map((r) => ({
      org: r.organizationName,
      bonuses: r.bonuses.map((b) => `${b.type}: +${b.totalAmount}€`),
      maluses: r.maluses.map((m) => `${m.type}: ${m.totalAmount}€`),
      net: r.netAmount,
    })),
    generatedAt: new Date().toISOString(),
  })
}
