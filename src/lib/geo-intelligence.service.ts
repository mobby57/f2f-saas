/**
 * Geo-Intelligence Service
 * 
 * Analyse géographique des performances de collecte.
 * Identifie les zones performantes vs zones mortes.
 * Recommande les meilleurs emplacements pour les prochaines missions.
 * 
 * Données exploitées :
 * - Géolocalisation des check-ins
 * - Adhésions par mission/lieu
 * - Taux de conversion par zone
 * - Qualité par zone (survie M1/M3)
 * - Horaires par zone
 */

import { prisma } from "./prisma"

export interface ZonePerformance {
  location: string
  lat?: number
  lng?: number
  missions: number
  totalAdhesions: number
  avgAdhesionsPerMission: number
  avgAdhesionsPerHour: number
  conversionRate: number // adhésions / heures terrain
  qualityScore: number // survie M1 moyenne
  bestHours: string // "10h-12h, 14h-16h"
  trend: "improving" | "stable" | "declining"
  recommendation: "expand" | "maintain" | "reduce" | "abandon"
}

export interface GeoReport {
  totalZones: number
  topZones: ZonePerformance[]
  worstZones: ZonePerformance[]
  recommendations: string[]
  optimalSchedule: { hour: number; avgAdhesions: number; qualityScore: number }[]
}

/**
 * Analyser la performance géographique d'une organisation
 */
export async function analyzeGeoPerformance(organizationId?: string): Promise<GeoReport> {
  const where: any = { status: { in: ["COMPLETED", "IN_PROGRESS"] } }
  if (organizationId) where.team = { organizationId }

  const missions = await prisma.mission.findMany({
    where,
    include: {
      checkins: {
        select: { checkInAt: true, checkOutAt: true, latitude: true, longitude: true },
      },
      campaign: {
        include: {
          adhesions: {
            select: { id: true, status: true, oneMonthOk: true, createdAt: true },
          },
        },
      },
    },
  })

  // Grouper par location
  const zoneMap = new Map<string, {
    missions: number
    adhesions: number
    validatedAdhesions: number
    totalHours: number
    survivalM1: { ok: number; total: number }
    hours: number[] // heures de la journée des adhésions
    lats: number[]
    lngs: number[]
  }>()

  for (const mission of missions) {
    const loc = mission.location || "Inconnu"
    const zone = zoneMap.get(loc) || {
      missions: 0, adhesions: 0, validatedAdhesions: 0, totalHours: 0,
      survivalM1: { ok: 0, total: 0 }, hours: [], lats: [], lngs: [],
    }

    zone.missions++

    // Heures terrain
    for (const ci of mission.checkins) {
      if (ci.checkInAt && ci.checkOutAt) {
        const hours = (ci.checkOutAt.getTime() - ci.checkInAt.getTime()) / (60 * 60 * 1000)
        zone.totalHours += hours
      }
      if (ci.latitude && ci.longitude) {
        zone.lats.push(ci.latitude)
        zone.lngs.push(ci.longitude)
      }
    }

    // Adhésions de cette campagne pendant cette mission
    const missionDate = mission.date
    const missionAdhesions = mission.campaign.adhesions.filter((a) => {
      const diff = Math.abs(a.createdAt.getTime() - missionDate.getTime())
      return diff < 24 * 60 * 60 * 1000 // Même jour
    })

    zone.adhesions += missionAdhesions.length
    zone.validatedAdhesions += missionAdhesions.filter((a) => a.status === "VALIDATED").length

    // Qualité M1
    for (const a of missionAdhesions) {
      if (a.oneMonthOk !== null) {
        zone.survivalM1.total++
        if (a.oneMonthOk) zone.survivalM1.ok++
      }
    }

    // Heures des adhésions (pour scoring horaire)
    for (const a of missionAdhesions) {
      zone.hours.push(a.createdAt.getHours())
    }

    zoneMap.set(loc, zone)
  }

  // Convertir en ZonePerformance
  const zones: ZonePerformance[] = Array.from(zoneMap.entries()).map(([location, data]) => {
    const avgPerMission = data.missions > 0 ? data.adhesions / data.missions : 0
    const avgPerHour = data.totalHours > 0 ? data.adhesions / data.totalHours : 0
    const qualityScore = data.survivalM1.total > 0
      ? Math.round((data.survivalM1.ok / data.survivalM1.total) * 100)
      : 50

    // Déterminer les meilleures heures
    const hourCounts = new Map<number, number>()
    for (const h of data.hours) {
      hourCounts.set(h, (hourCounts.get(h) || 0) + 1)
    }
    const sortedHours = [...hourCounts.entries()].sort((a, b) => b[1] - a[1])
    const bestHours = sortedHours.slice(0, 3).map(([h]) => `${h}h`).join(", ") || "—"

    // Recommandation
    let recommendation: "expand" | "maintain" | "reduce" | "abandon"
    if (avgPerHour >= 2 && qualityScore >= 75) recommendation = "expand"
    else if (avgPerHour >= 1 && qualityScore >= 60) recommendation = "maintain"
    else if (avgPerHour >= 0.5 || qualityScore >= 50) recommendation = "reduce"
    else recommendation = "abandon"

    // Trend (comparer premières missions vs dernières)
    const trend: "improving" | "stable" | "declining" = "stable" // Simplifié

    return {
      location,
      lat: data.lats.length > 0 ? data.lats.reduce((s, v) => s + v, 0) / data.lats.length : undefined,
      lng: data.lngs.length > 0 ? data.lngs.reduce((s, v) => s + v, 0) / data.lngs.length : undefined,
      missions: data.missions,
      totalAdhesions: data.adhesions,
      avgAdhesionsPerMission: Math.round(avgPerMission * 10) / 10,
      avgAdhesionsPerHour: Math.round(avgPerHour * 10) / 10,
      conversionRate: avgPerHour,
      qualityScore,
      bestHours,
      trend,
      recommendation,
    }
  })

  // Trier
  const sorted = zones.sort((a, b) => b.avgAdhesionsPerHour - a.avgAdhesionsPerHour)

  // Scoring horaire global
  const allHours = missions.flatMap((m) =>
    m.campaign.adhesions.map((a) => a.createdAt.getHours())
  )
  const hourStats = Array.from({ length: 24 }, (_, h) => {
    const count = allHours.filter((ah) => ah === h).length
    return { hour: h, avgAdhesions: count, qualityScore: 50 }
  }).filter((h) => h.avgAdhesions > 0)

  // Recommandations
  const recommendations: string[] = []
  const expandZones = sorted.filter((z) => z.recommendation === "expand")
  const abandonZones = sorted.filter((z) => z.recommendation === "abandon")

  if (expandZones.length > 0) {
    recommendations.push(`Augmenter la fréquence sur : ${expandZones.slice(0, 3).map((z) => z.location).join(", ")}`)
  }
  if (abandonZones.length > 0) {
    recommendations.push(`Réduire ou arrêter : ${abandonZones.map((z) => z.location).join(", ")}`)
  }
  if (hourStats.length > 0) {
    const bestHour = hourStats.sort((a, b) => b.avgAdhesions - a.avgAdhesions)[0]
    recommendations.push(`Meilleur créneau : ${bestHour.hour}h (${bestHour.avgAdhesions} adhésions enregistrées)`)
  }

  return {
    totalZones: zones.length,
    topZones: sorted.slice(0, 5),
    worstZones: sorted.slice(-3).reverse(),
    recommendations,
    optimalSchedule: hourStats.sort((a, b) => a.hour - b.hour),
  }
}

/**
 * NPS Donateur — Envoyer un SMS de satisfaction J+7
 * "Comment s'est passé votre échange avec notre collecteur ?"
 */
export async function scheduleNPSSurvey(adhesionId: string): Promise<void> {
  const adhesion = await prisma.adhesion.findUnique({
    where: { id: adhesionId },
    include: { onboarding: true },
  })

  if (!adhesion || !adhesion.donorPhone || !adhesion.onboarding) return

  const scheduledAt = new Date(adhesion.createdAt.getTime() + 7 * 24 * 60 * 60 * 1000)

  // Ne pas envoyer si déjà passé
  if (scheduledAt < new Date()) return

  await prisma.onboardingStep.create({
    data: {
      onboardingId: adhesion.onboarding.id,
      stepType: "CONFIRMATION_EMAIL", // Repurposed as NPS
      channel: "SMS",
      status: "SCHEDULED",
      scheduledAt,
      result: JSON.stringify({
        nps: true,
        template: "nps_survey_sms",
        message: `Bonjour ${adhesion.donorFirstName}, comment s'est passé votre échange avec notre équipe ? Répondez de 1 (mauvais) à 5 (excellent). Merci !`,
      }),
    },
  })
}
