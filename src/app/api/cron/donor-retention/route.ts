import { NextResponse } from "next/server"
import { scanAllDonorsRisk, triggerEngageRetain } from "@/lib/donor-retention.service"
import { cronGuard } from "@/lib/cron-guard"

/**
 * GET /api/cron/donor-retention — Scanner les donateurs à risque et déclencher Engage & Retain
 * 
 * À exécuter 2x par semaine (mardi + vendredi).
 * 
 * Actions :
 * 1. Scanne tous les donateurs actifs
 * 2. Pour chaque CRITICAL → séquence immédiate (appel + email + downgrade)
 * 3. Pour chaque AT_RISK → séquence standard (email impact + SMS + appel à J+7)
 * 4. Pour chaque WATCH → email impact léger
 */
export async function GET(request: Request) {
  const denied = cronGuard(request)
  if (denied) return denied
  const scan = await scanAllDonorsRisk()

  let actionsTriggered = 0

  // Déclencher Engage & Retain pour les CRITICAL et AT_RISK
  for (const donor of scan.topAtRisk) {
    try {
      const actions = await triggerEngageRetain(donor.adhesionId, donor.level)
      actionsTriggered += actions.length
    } catch {
      // Skip les erreurs individuelles
    }
  }

  return NextResponse.json({
    success: true,
    scan: {
      total: scan.total,
      safe: scan.safe,
      watch: scan.watch,
      atRisk: scan.atRisk,
      critical: scan.critical,
      retentionRate: scan.total > 0 ? Math.round(((scan.safe + scan.watch) / scan.total) * 100) : 100,
    },
    actions: {
      donorsTargeted: scan.topAtRisk.length,
      actionsTriggered,
    },
    topRisks: scan.topAtRisk.slice(0, 5).map((d) => ({
      name: d.donorName,
      score: d.score,
      level: d.level,
      action: d.recommendedAction,
      signals: d.signals.filter((s) => s.triggered).map((s) => s.name),
    })),
    executedAt: new Date().toISOString(),
  })
}
