import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { startRecoverySequence, markLost } from "@/lib/recovery.service"
import { logger } from "@/lib/logger"
import { hasValidCronSecret } from "@/lib/webhook-auth"

/**
 * GET /api/cron/recovery — Traitement des donateurs en échec de prélèvement
 *
 * À exécuter quotidiennement.
 *
 * Actions :
 * 1. Détecter les adhésions en échec sans séquence de récupération → démarrer
 * 2. Marquer comme LOST les séquences de récupération > 21 jours sans résultat
 */
export async function GET(request: NextRequest) {
  if (!hasValidCronSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let started = 0
  let markedLost = 0

  // 1. Adhésions en FIRST_DEBIT_FAILED sans séquence de recovery active
  const failedOnboardings = await prisma.donorOnboarding.findMany({
    where: {
      status: "FIRST_DEBIT_FAILED",
    },
    include: {
      adhesion: { select: { id: true, status: true } },
      steps: {
        where: { result: { contains: "recoverySequence" } },
        select: { id: true },
      },
    },
  })

  for (const onb of failedOnboardings) {
    // Si pas encore de steps de recovery → démarrer
    if (onb.steps.length === 0 && onb.adhesion.status !== "CANCELLED") {
      try {
        await startRecoverySequence(onb.adhesionId)
        started++
      } catch (error) {
        logger.error({ error, adhesionId: onb.adhesionId }, "Failed to start recovery sequence")
      }
    }
  }

  // 2. Séquences > 21 jours sans résolution → LOST
  const twentyOneDaysAgo = new Date(Date.now() - 21 * 24 * 60 * 60 * 1000)

  const staleRecoveries = await prisma.donorOnboarding.findMany({
    where: {
      status: "FIRST_DEBIT_FAILED",
      updatedAt: { lte: twentyOneDaysAgo },
    },
    include: {
      steps: {
        where: { result: { contains: "recoverySequence" } },
        orderBy: { scheduledAt: "desc" },
        take: 1,
      },
    },
  })

  for (const onb of staleRecoveries) {
    // Vérifier que la recovery a commencé il y a > 21 jours
    if (onb.steps.length > 0) {
      try {
        await markLost(onb.adhesionId)
        markedLost++
      } catch (error) {
        logger.error({ error, adhesionId: onb.adhesionId }, "Failed to mark stale recovery as lost")
      }
    }
  }

  return NextResponse.json({
    success: true,
    recoveryStarted: started,
    markedLost,
    processedAt: new Date().toISOString(),
  })
}
