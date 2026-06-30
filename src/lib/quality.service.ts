import { prisma } from "./prisma"

// ─── ATTRITION TRACKING ─────────────────────────────────────────────────────

interface AttritionCheckResult {
  checked: number
  flaggedOneMonth: number
  flaggedThreeMonth: number
  flaggedSixMonth: number
  flaggedTwelveMonth: number
}

/**
 * Vérifie les adhésions pour le suivi qualité attrition.
 * Doit être appelé quotidiennement (cron).
 *
 * Logique :
 * - J+30 : si pas marquée oneMonthOk → flag attrition potentielle
 * - J+90 : idem threeMonthOk
 * - J+180 : idem sixMonthOk
 * - J+365 : idem twelveMonthOk
 */
export async function runAttritionCheck(): Promise<AttritionCheckResult> {
  const now = new Date()
  let flaggedOneMonth = 0
  let flaggedThreeMonth = 0
  let flaggedSixMonth = 0
  let flaggedTwelveMonth = 0

  // Adhésions validées qui n'ont pas encore été vérifiées
  const adhesions = await prisma.adhesion.findMany({
    where: {
      status: "VALIDATED",
      validatedAt: { not: null },
    },
  })

  for (const adhesion of adhesions) {
    if (!adhesion.validatedAt) continue

    const validatedAt = new Date(adhesion.validatedAt)
    const daysSinceValidation = Math.floor(
      (now.getTime() - validatedAt.getTime()) / (1000 * 60 * 60 * 24)
    )

    // J+30 check
    if (daysSinceValidation >= 30 && adhesion.oneMonthOk === null) {
      // Ici on connecterait au CRM/prélèvement pour vérifier
      // Pour l'instant on flag comme "à vérifier"
      flaggedOneMonth++
    }

    // J+90 check
    if (daysSinceValidation >= 90 && adhesion.threeMonthOk === null) {
      flaggedThreeMonth++
    }

    // J+180 check
    if (daysSinceValidation >= 180 && adhesion.sixMonthOk === null) {
      flaggedSixMonth++
    }

    // J+365 check
    if (daysSinceValidation >= 365 && adhesion.twelveMonthOk === null) {
      flaggedTwelveMonth++
    }
  }

  return {
    checked: adhesions.length,
    flaggedOneMonth,
    flaggedThreeMonth,
    flaggedSixMonth,
    flaggedTwelveMonth,
  }
}

/**
 * Marque une adhésion comme confirmée à un checkpoint
 */
export async function confirmCheckpoint(
  adhesionId: string,
  checkpoint: "oneMonth" | "threeMonth" | "sixMonth" | "twelveMonth"
) {
  const data: Record<string, boolean> = {}
  data[`${checkpoint}Ok`] = true

  return prisma.adhesion.update({
    where: { id: adhesionId },
    data,
  })
}

/**
 * Marque une adhésion comme annulée à un checkpoint (attrition confirmée)
 */
export async function confirmAttrition(adhesionId: string, checkpoint: string) {
  return prisma.adhesion.update({
    where: { id: adhesionId },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
      cancellationReason: `Attrition confirmée à ${checkpoint}`,
    },
  })
}

/**
 * Stats de qualité pour une campagne
 */
export async function getCampaignQualityStats(campaignId: string) {
  const adhesions = await prisma.adhesion.findMany({
    where: { campaignId, status: { in: ["VALIDATED", "CANCELLED"] } },
  })

  const total = adhesions.length
  const validated = adhesions.filter((a) => a.status === "VALIDATED").length
  const cancelled = adhesions.filter((a) => a.status === "CANCELLED").length

  const retentionOneMonth = adhesions.filter((a) => a.oneMonthOk === true).length
  const retentionThreeMonth = adhesions.filter((a) => a.threeMonthOk === true).length
  const retentionSixMonth = adhesions.filter((a) => a.sixMonthOk === true).length
  const retentionTwelveMonth = adhesions.filter((a) => a.twelveMonthOk === true).length

  return {
    total,
    validated,
    cancelled,
    attritionRate: total > 0 ? cancelled / total : 0,
    retention: {
      oneMonth: total > 0 ? retentionOneMonth / total : 0,
      threeMonth: total > 0 ? retentionThreeMonth / total : 0,
      sixMonth: total > 0 ? retentionSixMonth / total : 0,
      twelveMonth: total > 0 ? retentionTwelveMonth / total : 0,
    },
  }
}
