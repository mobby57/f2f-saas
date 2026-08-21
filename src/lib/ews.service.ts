/**
 * Early Warning System (EWS)
 * 
 * Détecte qu'un partenaire décroche AVANT que sa certification ne baisse.
 * Analyse les tendances sur une fenêtre glissante de 4 semaines.
 * 
 * Référence : Livre Blanc §8.6 — Évaluation continue
 * 
 * Indicateurs surveillés :
 * 1. Volume d'adhésions (baisse >25% vs 4 semaines précédentes)
 * 2. Taux de rejet (hausse >10 points)
 * 3. Survie M1 récente (passe sous 80% sur les 2 dernières semaines)
 * 4. Taux de saisie tardive (>48h entre signature et saisie)
 * 
 * Niveaux d'alerte :
 * - WARNING : tendance détectée (1 semaine)
 * - ESCALATION : tendance confirmée (2+ semaines)
 * - CRITICAL : action requise (4+ semaines sans amélioration)
 */

import { prisma } from "./prisma"
import { NetworkNotifications } from "./notifications.service"

export type EWSAlertLevel = "WARNING" | "ESCALATION" | "CRITICAL"

export interface EWSIndicator {
  name: string
  currentValue: number
  previousValue: number
  threshold: number
  breached: boolean
  trend: "improving" | "stable" | "declining" | "critical"
  delta: number // Variation en points de %
}

export interface EWSReport {
  organizationId: string
  organizationName: string
  alertLevel: EWSAlertLevel | null
  indicators: EWSIndicator[]
  weeksSinceFirstAlert: number
  recommendations: string[]
  evaluatedAt: Date
}

/**
 * Exécuter le Early Warning System pour tous les partenaires
 */
export async function runEarlyWarningSystem(): Promise<EWSReport[]> {
  const reports: EWSReport[] = []

  // Récupérer les organisations actives avec données
  const organizations = await prisma.organization.findMany({
    where: {
      contractAssignments: { some: { status: "ACTIVE" } },
    },
    include: {
      campaigns: {
        include: {
          adhesions: {
            select: {
              id: true,
              status: true,
              oneMonthOk: true,
              createdAt: true,
              validatedAt: true,
            },
          },
        },
      },
    },
  })

  const now = new Date()

  for (const org of organizations) {
    const allAdhesions = org.campaigns.flatMap((c) => c.adhesions)
    if (allAdhesions.length < 5) continue

    const indicators: EWSIndicator[] = []

    // === Indicateur 1 : Volume d'adhésions (4 sem. courantes vs 4 sem. précédentes) ===
    const fourWeeksAgo = new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000)
    const eightWeeksAgo = new Date(now.getTime() - 56 * 24 * 60 * 60 * 1000)

    const currentPeriodAdhesions = allAdhesions.filter(
      (a) => a.createdAt >= fourWeeksAgo && a.createdAt <= now
    ).length

    const previousPeriodAdhesions = allAdhesions.filter(
      (a) => a.createdAt >= eightWeeksAgo && a.createdAt < fourWeeksAgo
    ).length

    const volumeChange = previousPeriodAdhesions > 0
      ? ((currentPeriodAdhesions - previousPeriodAdhesions) / previousPeriodAdhesions) * 100
      : 0

    indicators.push({
      name: "Volume adhésions (4 sem.)",
      currentValue: currentPeriodAdhesions,
      previousValue: previousPeriodAdhesions,
      threshold: -25, // Baisse de 25% = alerte
      breached: volumeChange < -25,
      trend: volumeChange < -25 ? "critical" : volumeChange < -10 ? "declining" : volumeChange > 10 ? "improving" : "stable",
      delta: Math.round(volumeChange),
    })

    // === Indicateur 2 : Taux de rejet (2 sem. courantes vs 2 sem. précédentes) ===
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000)

    const recentAdhesions = allAdhesions.filter((a) => a.createdAt >= twoWeeksAgo)
    const recentRejected = recentAdhesions.filter((a) => a.status === "REJECTED").length
    const recentRejectRate = recentAdhesions.length > 0
      ? (recentRejected / recentAdhesions.length) * 100
      : 0

    const olderAdhesions = allAdhesions.filter(
      (a) => a.createdAt >= fourWeeksAgo && a.createdAt < twoWeeksAgo
    )
    const olderRejected = olderAdhesions.filter((a) => a.status === "REJECTED").length
    const olderRejectRate = olderAdhesions.length > 0
      ? (olderRejected / olderAdhesions.length) * 100
      : 0

    const rejectDelta = recentRejectRate - olderRejectRate

    indicators.push({
      name: "Taux de rejet",
      currentValue: Math.round(recentRejectRate),
      previousValue: Math.round(olderRejectRate),
      threshold: 10, // Hausse de 10 points = alerte
      breached: rejectDelta > 10,
      trend: rejectDelta > 10 ? "critical" : rejectDelta > 5 ? "declining" : rejectDelta < -5 ? "improving" : "stable",
      delta: Math.round(rejectDelta),
    })

    // === Indicateur 3 : Survie M1 récente (2 dernières semaines) ===
    const recentWithM1 = allAdhesions.filter(
      (a) => a.oneMonthOk !== null && a.createdAt >= fourWeeksAgo
    )
    const recentSurvivalM1 = recentWithM1.length > 0
      ? (recentWithM1.filter((a) => a.oneMonthOk === true).length / recentWithM1.length) * 100
      : 100 // Pas de données = pas d'alerte

    const olderWithM1 = allAdhesions.filter(
      (a) => a.oneMonthOk !== null && a.createdAt >= eightWeeksAgo && a.createdAt < fourWeeksAgo
    )
    const olderSurvivalM1 = olderWithM1.length > 0
      ? (olderWithM1.filter((a) => a.oneMonthOk === true).length / olderWithM1.length) * 100
      : 100

    indicators.push({
      name: "Survie M1 récente",
      currentValue: Math.round(recentSurvivalM1),
      previousValue: Math.round(olderSurvivalM1),
      threshold: 80, // Sous 80% = alerte
      breached: recentSurvivalM1 < 80 && recentWithM1.length >= 3,
      trend: recentSurvivalM1 < 70 ? "critical" : recentSurvivalM1 < 80 ? "declining" : "stable",
      delta: Math.round(recentSurvivalM1 - olderSurvivalM1),
    })

    // === Indicateur 4 : Saisie tardive (>48h) ===
    const recentValidated = allAdhesions.filter(
      (a) => a.validatedAt && a.createdAt >= fourWeeksAgo
    )
    const lateEntries = recentValidated.filter((a) => {
      if (!a.validatedAt) return false
      const delay = a.validatedAt.getTime() - a.createdAt.getTime()
      return delay > 48 * 60 * 60 * 1000
    }).length
    const lateRate = recentValidated.length > 0
      ? (lateEntries / recentValidated.length) * 100
      : 0

    indicators.push({
      name: "Saisie tardive (>48h)",
      currentValue: Math.round(lateRate),
      previousValue: 0,
      threshold: 20, // >20% de saisies tardives = alerte
      breached: lateRate > 20,
      trend: lateRate > 30 ? "critical" : lateRate > 20 ? "declining" : "stable",
      delta: Math.round(lateRate),
    })

    // === Déterminer le niveau d'alerte ===
    const breachedCount = indicators.filter((i) => i.breached).length
    const criticalCount = indicators.filter((i) => i.trend === "critical").length

    let alertLevel: EWSAlertLevel | null = null
    if (criticalCount >= 2 || breachedCount >= 3) {
      alertLevel = "CRITICAL"
    } else if (criticalCount >= 1 || breachedCount >= 2) {
      alertLevel = "ESCALATION"
    } else if (breachedCount >= 1) {
      alertLevel = "WARNING"
    }

    // Compter les semaines depuis la première alerte (historique)
    const previousAlerts = await prisma.auditLog.findMany({
      where: {
        action: { startsWith: "ews." },
        details: { contains: org.id },
        createdAt: { gte: new Date(now.getTime() - 8 * 7 * 24 * 60 * 60 * 1000) },
      },
      orderBy: { createdAt: "asc" },
    })
    const weeksSinceFirstAlert = previousAlerts.length > 0
      ? Math.ceil((now.getTime() - previousAlerts[0].createdAt.getTime()) / (7 * 24 * 60 * 60 * 1000))
      : 0

    // Escalade basée sur la durée
    if (alertLevel === "WARNING" && weeksSinceFirstAlert >= 2) alertLevel = "ESCALATION"
    if (alertLevel === "ESCALATION" && weeksSinceFirstAlert >= 4) alertLevel = "CRITICAL"

    // Recommandations
    const recommendations: string[] = []
    if (indicators[0].breached) recommendations.push("Vérifier la capacité de l'équipe terrain et le planning des missions")
    if (indicators[1].breached) recommendations.push("Auditer la qualité des saisies et former les collecteurs sur les critères de validation")
    if (indicators[2].breached) recommendations.push("Analyser les causes d'attrition M1 (qualité du discours, ciblage donateurs)")
    if (indicators[3].breached) recommendations.push("Rappeler l'obligation de saisie sous 24h et vérifier l'accès mobile")

    const report: EWSReport = {
      organizationId: org.id,
      organizationName: org.name,
      alertLevel,
      indicators,
      weeksSinceFirstAlert,
      recommendations,
      evaluatedAt: now,
    }

    reports.push(report)

    // === Actions automatiques selon le niveau ===
    if (alertLevel) {
      // Logger l'alerte
      await prisma.auditLog.create({
        data: {
          action: `ews.${alertLevel.toLowerCase()}`,
          resource: "organization",
          resourceId: org.id,
          details: JSON.stringify(report),
          status: "SUCCESS",
        },
      })

      // Notifications
      if (alertLevel === "WARNING") {
        await NetworkNotifications.qualityAlert({
          organizationId: org.id,
          organizationName: org.name,
          metric: "Tendance globale",
          currentValue: indicators.filter((i) => !i.breached).length / indicators.length,
          threshold: 0.75,
          trend: "declining",
        })
      } else if (alertLevel === "ESCALATION" || alertLevel === "CRITICAL") {
        await NetworkNotifications.qualityAlert({
          organizationId: org.id,
          organizationName: org.name,
          metric: `EWS ${alertLevel} (${breachedCount} indicateurs en alerte)`,
          currentValue: 0,
          threshold: 0,
          trend: "critical",
        })
      }
    }
  }

  return reports
}
