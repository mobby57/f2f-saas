/**
 * Bonus/Malus Quality Service
 * 
 * Référence : Livre Blanc §4.3-4.4 — Système d'incitation qualité
 * 
 * Calcul automatique mensuel des bonus et malus basés sur les taux de survie.
 * Intégré à la facturation (ajouté comme lignes de facture).
 * 
 * Grille (LB §4) :
 * 
 * BONUS (cumulables) :
 * - M3 > 80% → +10€/adhésion éligible
 * - M6 > 70% → +15€/adhésion éligible  
 * - M12 > 60% → +20€/adhésion éligible
 * 
 * MALUS (non cumulables, le plus sévère s'applique) :
 * - M1 < 85% → -20€/adhésion en excès
 * - M3 < 65% → -30€/adhésion en excès
 * - M6 < 55% → -50€/adhésion en excès
 * 
 * Contestation : 15 jours après notification
 */

import { prisma } from "./prisma"
import { NetworkNotifications } from "./notifications.service"

export interface BonusMalusResult {
  organizationId: string
  organizationName: string
  period: string // "2026-07"
  bonuses: AdjustmentDetail[]
  maluses: AdjustmentDetail[]
  netAmount: number // Positif = bonus net, négatif = malus net
  adhesionsEvaluated: number
}

export interface AdjustmentDetail {
  type: string
  survivalRate: number
  threshold: number
  eligibleCount: number
  amountPerUnit: number
  totalAmount: number
}

/**
 * Calculer les bonus/malus pour une organisation sur un mois donné
 */
export async function calculateBonusMalus(
  organizationId: string,
  periodMonth: Date = new Date()
): Promise<BonusMalusResult> {
  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: organizationId },
    select: { id: true, name: true },
  })

  const period = `${periodMonth.getFullYear()}-${String(periodMonth.getMonth() + 1).padStart(2, "0")}`

  // Récupérer les adhésions validées de cette org avec checkpoints
  const adhesions = await prisma.adhesion.findMany({
    where: {
      campaign: { organizationId },
      status: "VALIDATED",
    },
    select: {
      id: true,
      oneMonthOk: true,
      threeMonthOk: true,
      sixMonthOk: true,
      twelveMonthOk: true,
      createdAt: true,
    },
  })

  const bonuses: AdjustmentDetail[] = []
  const maluses: AdjustmentDetail[] = []

  // === BONUS M3 : survie M3 > 80% → +10€ ===
  const withM3 = adhesions.filter((a) => a.threeMonthOk !== null)
  if (withM3.length >= 10) {
    const survivalM3 = withM3.filter((a) => a.threeMonthOk === true).length / withM3.length
    if (survivalM3 > 0.80) {
      const eligible = withM3.filter((a) => a.threeMonthOk === true).length
      bonuses.push({
        type: "BONUS_M3",
        survivalRate: survivalM3,
        threshold: 0.80,
        eligibleCount: eligible,
        amountPerUnit: 10,
        totalAmount: eligible * 10,
      })
    }
  }

  // === BONUS M6 : survie M6 > 70% → +15€ ===
  const withM6 = adhesions.filter((a) => a.sixMonthOk !== null)
  if (withM6.length >= 10) {
    const survivalM6 = withM6.filter((a) => a.sixMonthOk === true).length / withM6.length
    if (survivalM6 > 0.70) {
      const eligible = withM6.filter((a) => a.sixMonthOk === true).length
      bonuses.push({
        type: "BONUS_M6",
        survivalRate: survivalM6,
        threshold: 0.70,
        eligibleCount: eligible,
        amountPerUnit: 15,
        totalAmount: eligible * 15,
      })
    }
  }

  // === BONUS M12 : survie M12 > 60% → +20€ ===
  const withM12 = adhesions.filter((a) => a.twelveMonthOk !== null)
  if (withM12.length >= 10) {
    const survivalM12 = withM12.filter((a) => a.twelveMonthOk === true).length / withM12.length
    if (survivalM12 > 0.60) {
      const eligible = withM12.filter((a) => a.twelveMonthOk === true).length
      bonuses.push({
        type: "BONUS_M12",
        survivalRate: survivalM12,
        threshold: 0.60,
        eligibleCount: eligible,
        amountPerUnit: 20,
        totalAmount: eligible * 20,
      })
    }
  }

  // === MALUS M1 : survie M1 < 85% → -20€/excès ===
  const withM1 = adhesions.filter((a) => a.oneMonthOk !== null)
  if (withM1.length >= 10) {
    const survivalM1 = withM1.filter((a) => a.oneMonthOk === true).length / withM1.length
    if (survivalM1 < 0.85) {
      // "Excès" = nombre d'adhésions au-delà du taux acceptable
      const expectedOk = Math.ceil(withM1.length * 0.85)
      const actualOk = withM1.filter((a) => a.oneMonthOk === true).length
      const excess = Math.max(0, expectedOk - actualOk)
      if (excess > 0) {
        maluses.push({
          type: "PENALTY_M1",
          survivalRate: survivalM1,
          threshold: 0.85,
          eligibleCount: excess,
          amountPerUnit: -20,
          totalAmount: excess * -20,
        })
      }
    }
  }

  // === MALUS M3 : survie M3 < 65% → -30€/excès ===
  if (withM3.length >= 10) {
    const survivalM3 = withM3.filter((a) => a.threeMonthOk === true).length / withM3.length
    if (survivalM3 < 0.65) {
      const expectedOk = Math.ceil(withM3.length * 0.65)
      const actualOk = withM3.filter((a) => a.threeMonthOk === true).length
      const excess = Math.max(0, expectedOk - actualOk)
      if (excess > 0) {
        maluses.push({
          type: "PENALTY_M3",
          survivalRate: survivalM3,
          threshold: 0.65,
          eligibleCount: excess,
          amountPerUnit: -30,
          totalAmount: excess * -30,
        })
      }
    }
  }

  // === MALUS M6 : survie M6 < 55% → -50€/excès ===
  if (withM6.length >= 10) {
    const survivalM6 = withM6.filter((a) => a.sixMonthOk === true).length / withM6.length
    if (survivalM6 < 0.55) {
      const expectedOk = Math.ceil(withM6.length * 0.55)
      const actualOk = withM6.filter((a) => a.sixMonthOk === true).length
      const excess = Math.max(0, expectedOk - actualOk)
      if (excess > 0) {
        maluses.push({
          type: "PENALTY_M6",
          survivalRate: survivalM6,
          threshold: 0.55,
          eligibleCount: excess,
          amountPerUnit: -50,
          totalAmount: excess * -50,
        })
      }
    }
  }

  // Malus non cumulables : ne garder que le plus sévère
  const worstMalus = maluses.length > 0
    ? [maluses.sort((a, b) => a.totalAmount - b.totalAmount)[0]]
    : []

  const totalBonus = bonuses.reduce((s, b) => s + b.totalAmount, 0)
  const totalMalus = worstMalus.reduce((s, m) => s + m.totalAmount, 0)
  const netAmount = totalBonus + totalMalus

  return {
    organizationId: org.id,
    organizationName: org.name,
    period,
    bonuses,
    maluses: worstMalus,
    netAmount,
    adhesionsEvaluated: adhesions.length,
  }
}

/**
 * Exécuter le calcul bonus/malus pour toutes les organisations actives
 * et créer les QualityAdjustment en base
 */
export async function processAllBonusMalus(
  periodMonth: Date = new Date()
): Promise<{ processed: number; results: BonusMalusResult[] }> {
  const period = `${periodMonth.getFullYear()}-${String(periodMonth.getMonth() + 1).padStart(2, "0")}`

  // Organisations actives (avec au moins une attribution)
  const orgs = await prisma.organization.findMany({
    where: { contractAssignments: { some: { status: "ACTIVE" } } },
    select: { id: true },
  })

  const results: BonusMalusResult[] = []

  for (const org of orgs) {
    const result = await calculateBonusMalus(org.id, periodMonth)

    // Ne rien créer si pas de bonus ni malus
    if (result.bonuses.length === 0 && result.maluses.length === 0) continue

    results.push(result)

    // Créer les QualityAdjustment en base
    for (const bonus of result.bonuses) {
      await prisma.qualityAdjustment.create({
        data: {
          organizationId: org.id,
          period,
          type: bonus.type as any,
          adhesionCount: result.adhesionsEvaluated,
          eligibleCount: bonus.eligibleCount,
          rateUsed: bonus.survivalRate,
          thresholdUsed: bonus.threshold,
          amountPerUnit: bonus.amountPerUnit,
          totalAmount: bonus.totalAmount,
          status: "CALCULATED",
        },
      })
    }

    for (const malus of result.maluses) {
      await prisma.qualityAdjustment.create({
        data: {
          organizationId: org.id,
          period,
          type: malus.type as any,
          adhesionCount: result.adhesionsEvaluated,
          eligibleCount: malus.eligibleCount,
          rateUsed: malus.survivalRate,
          thresholdUsed: malus.threshold,
          amountPerUnit: malus.amountPerUnit,
          totalAmount: malus.totalAmount,
          status: "CALCULATED",
        },
      })
    }

    // Notifier le partenaire
    const notifTitle = result.netAmount >= 0
      ? `🎉 Bonus qualité : +${result.netAmount}€`
      : `⚠️ Malus qualité : ${result.netAmount}€`

    const notifMessage = result.netAmount >= 0
      ? `Félicitations ! Vos indicateurs de survie vous rapportent un bonus de ${result.netAmount}€ sur la période ${period}. Contestable sous 15 jours.`
      : `Votre taux de survie est sous les seuils requis. Un malus de ${Math.abs(result.netAmount)}€ sera appliqué sur votre prochaine facture. Contestable sous 15 jours.`

    await NetworkNotifications.invoiceIssued({
      organizationId: org.id,
      invoiceNumber: `ADJ-${period}`,
      amount: result.netAmount,
      type: "retrocession",
    })
  }

  return { processed: results.length, results }
}

/**
 * Approuver un ajustement (après les 15 jours de contestation)
 */
export async function approveAdjustments(period: string): Promise<number> {
  const fifteenDaysAgo = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)

  const result = await prisma.qualityAdjustment.updateMany({
    where: {
      period,
      status: "CALCULATED",
      createdAt: { lte: fifteenDaysAgo },
    },
    data: {
      status: "APPROVED",
      appliedAt: new Date(),
    },
  })

  return result.count
}

/**
 * Contester un ajustement
 */
export async function contestAdjustment(adjustmentId: string, reason?: string): Promise<void> {
  await prisma.qualityAdjustment.update({
    where: { id: adjustmentId },
    data: { status: "CONTESTED" },
  })

  // Logger la contestation
  await prisma.auditLog.create({
    data: {
      action: "quality_adjustment.contested",
      resource: "quality_adjustment",
      resourceId: adjustmentId,
      details: JSON.stringify({ reason }),
      status: "SUCCESS",
    },
  })
}
