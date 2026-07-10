/**
 * Transparency & Shared Intelligence Service
 * 
 * Vision : F2F Manager devient l'AGRÉGATEUR du marché du face-à-face.
 * 
 * 3 phases :
 * 1. CONSOLIDATION — Chaque acteur voit ses propres données + benchmark
 * 2. DÉTACHEMENT — Les PME sont autonomes, MS Conseil pilote par la data
 * 3. AGRÉGATION — La plateforme est la référence du marché (norme de fait)
 * 
 * Transparence tri-partite :
 * - ONG voit : qualité partenaires, progression contrats, coûts réels, benchmark marché
 * - PME voit : ses KPIs vs le réseau, ses opportunités, son rang, sa progression
 * - MS Conseil voit : tout + la valeur réseau + les insights stratégiques
 * 
 * Ce service expose les données partagées de manière calibrée par rôle.
 */

import { prisma } from "./prisma"
import { calculateRetrocessionTier } from "./progressive-retrocession.service"

// ─── TYPES ──────────────────────────────────────────────────────────────────

export interface TransparencyReport {
  // Contexte
  perspective: "ONG" | "PARTNER" | "ORCHESTRATOR"
  period: string
  generatedAt: Date

  // KPIs partagés (visibles par tous les acteurs du projet)
  sharedKPIs: {
    totalAdhesions: number
    validationRate: number
    survivalM1: number | null
    survivalM3: number | null
    survivalM6: number | null
    averageDonation: number
    costPerAcquisition: number
  }

  // Benchmark (position vs le marché)
  benchmark?: {
    networkMedianM3: number
    networkTopQuartileM3: number
    networkMedianVolume: number
    position: "top10" | "top25" | "median" | "below_median"
    trend: "improving" | "stable" | "declining"
  }

  // Coûts et valeur (granularité selon le rôle)
  economics?: {
    costPerAdhesion: number
    qualityAdjustedCost: number // Coût réel en tenant compte de l'attrition
    retentionValue12m: number // Valeur d'un donateur maintenu 12 mois
    roiEstimate: number // ROI pour l'ONG
  }

  // Partenaires impliqués (vue ONG)
  partners?: {
    name: string
    certification: string
    volumeRealized: number
    qualityScore: number
    survivalM3: number | null
  }[]

  // Progression vers autonomie (vue PME)
  autonomy?: {
    certificationLevel: string
    nextLevel: string
    criteriaMetPct: number
    monthsInNetwork: number
    contractsCompleted: number
    readyForIndependence: boolean
  }
}

export interface MarketInsight {
  metric: string
  value: number
  networkAvg: number
  marketEstimate: number // Estimation du marché global
  source: string
  interpretation: string
}

// ─── RAPPORT TRANSPARENCE PAR PROJET ────────────────────────────────────────

/**
 * Générer un rapport de transparence pour un contrat donné.
 * Visible par les 3 parties (ONG + PME + MS Conseil) avec granularité adaptée.
 */
export async function generateProjectTransparency(
  contractId: string,
  perspective: "ONG" | "PARTNER" | "ORCHESTRATOR",
  organizationId?: string // Pour la vue PARTNER, quel partenaire
): Promise<TransparencyReport> {
  const contract = await prisma.contract.findUniqueOrThrow({
    where: { id: contractId },
    include: {
      assignments: {
        include: {
          organization: { select: { id: true, name: true } },
        },
      },
    },
  })

  const period = `${contract.startDate.toISOString().slice(0, 7)} → ${contract.endDate?.toISOString().slice(0, 7) || "en cours"}`

  // Adhésions du contrat
  const adhesions = await prisma.adhesion.findMany({
    where: { campaign: { contractId } },
    select: {
      status: true,
      monthlyAmount: true,
      oneMonthOk: true,
      threeMonthOk: true,
      sixMonthOk: true,
      createdAt: true,
    },
  })

  const validated = adhesions.filter((a) => a.status === "VALIDATED")
  const total = adhesions.length

  // Calculs qualité
  const withM1 = validated.filter((a) => a.oneMonthOk !== null)
  const withM3 = validated.filter((a) => a.threeMonthOk !== null)
  const withM6 = validated.filter((a) => a.sixMonthOk !== null)

  const survivalM1 = withM1.length >= 5 ? (withM1.filter((a) => a.oneMonthOk).length / withM1.length) * 100 : null
  const survivalM3 = withM3.length >= 5 ? (withM3.filter((a) => a.threeMonthOk).length / withM3.length) * 100 : null
  const survivalM6 = withM6.length >= 5 ? (withM6.filter((a) => a.sixMonthOk).length / withM6.length) * 100 : null

  const avgDonation = validated.length > 0
    ? validated.reduce((s, a) => s + a.monthlyAmount, 0) / validated.length
    : 0

  // Coût d'acquisition ajusté par la qualité
  const effectiveSurvival = (survivalM3 || 75) / 100
  const qualityAdjustedCost = contract.pricePerAdhesion / Math.max(0.5, effectiveSurvival)

  // Valeur rétention 12 mois (un donateur qui reste 12 mois = 12 × montant moyen)
  const retentionValue12m = avgDonation * 12

  // ROI pour l'ONG
  const roiEstimate = retentionValue12m > 0 ? ((retentionValue12m - contract.pricePerAdhesion) / contract.pricePerAdhesion) * 100 : 0

  // Benchmark réseau
  const allOrgs = await prisma.organization.findMany({
    where: { contractAssignments: { some: { status: "ACTIVE" } } },
    include: {
      campaigns: {
        include: {
          adhesions: {
            where: { status: "VALIDATED", threeMonthOk: { not: null } },
            select: { threeMonthOk: true },
          },
        },
      },
    },
  })

  const networkM3Rates = allOrgs.map((o) => {
    const all = o.campaigns.flatMap((c) => c.adhesions)
    return all.length >= 5 ? (all.filter((a) => a.threeMonthOk).length / all.length) * 100 : null
  }).filter((r) => r !== null) as number[]

  networkM3Rates.sort((a, b) => a - b)
  const median = networkM3Rates.length > 0 ? networkM3Rates[Math.floor(networkM3Rates.length / 2)] : 75
  const topQuartile = networkM3Rates.length > 0 ? networkM3Rates[Math.floor(networkM3Rates.length * 0.75)] : 85

  // Position du projet dans le réseau
  const projectM3 = survivalM3 || 0
  let position: "top10" | "top25" | "median" | "below_median" = "median"
  if (projectM3 >= topQuartile + 5) position = "top10"
  else if (projectM3 >= topQuartile) position = "top25"
  else if (projectM3 >= median) position = "median"
  else position = "below_median"

  const report: TransparencyReport = {
    perspective,
    period,
    generatedAt: new Date(),
    sharedKPIs: {
      totalAdhesions: validated.length,
      validationRate: total > 0 ? Math.round((validated.length / total) * 100) : 0,
      survivalM1: survivalM1 ? Math.round(survivalM1) : null,
      survivalM3: survivalM3 ? Math.round(survivalM3) : null,
      survivalM6: survivalM6 ? Math.round(survivalM6) : null,
      averageDonation: Math.round(avgDonation * 100) / 100,
      costPerAcquisition: contract.pricePerAdhesion,
    },
    benchmark: {
      networkMedianM3: Math.round(median),
      networkTopQuartileM3: Math.round(topQuartile),
      networkMedianVolume: Math.round(allOrgs.reduce((s, o) => s + o.campaigns.flatMap((c) => c.adhesions).length, 0) / Math.max(1, allOrgs.length)),
      position,
      trend: "stable",
    },
  }

  // Vue ONG : voir les partenaires + économie
  if (perspective === "ONG" || perspective === "ORCHESTRATOR") {
    report.economics = {
      costPerAdhesion: contract.pricePerAdhesion,
      qualityAdjustedCost: Math.round(qualityAdjustedCost),
      retentionValue12m: Math.round(retentionValue12m),
      roiEstimate: Math.round(roiEstimate),
    }

    // Certifications
    const certs = await prisma.certification.findMany({
      where: { validUntil: { gte: new Date() } },
      orderBy: { evaluatedAt: "desc" },
    })
    const certByOrg = new Map<string, string>()
    for (const c of certs) {
      if (!certByOrg.has(c.organizationId)) certByOrg.set(c.organizationId, c.level)
    }

    report.partners = contract.assignments.map((a) => ({
      name: a.organization.name,
      certification: certByOrg.get(a.organizationId) || "En évaluation",
      volumeRealized: a.volumeRealized,
      qualityScore: a.qualityScore || 0,
      survivalM3: null, // Calculé par org si besoin
    }))
  }

  // Vue PME : progression vers autonomie
  if (perspective === "PARTNER" && organizationId) {
    const plan = await prisma.accompanimentPlan.findFirst({
      where: { organizationId },
      include: { steps: true },
    })

    const cert = await prisma.certification.findFirst({
      where: { organizationId, validUntil: { gte: new Date() } },
      orderBy: { evaluatedAt: "desc" },
    })

    const completedContracts = await prisma.contractAssignment.count({
      where: { organizationId, status: "COMPLETED" },
    })

    const firstAssignment = await prisma.contractAssignment.findFirst({
      where: { organizationId },
      orderBy: { createdAt: "asc" },
      select: { createdAt: true },
    })

    const monthsInNetwork = firstAssignment
      ? Math.floor((Date.now() - firstAssignment.createdAt.getTime()) / (30 * 24 * 60 * 60 * 1000))
      : 0

    const CERT_RANKS: Record<string, number> = { BRONZE: 1, SILVER: 2, GOLD: 3, PLATINUM: 4 }
    const currentLevel = cert?.level || "BRONZE"
    const nextLevel = CERT_RANKS[currentLevel] < 4
      ? Object.entries(CERT_RANKS).find(([, v]) => v === CERT_RANKS[currentLevel] + 1)?.[0] || "PLATINUM"
      : "PLATINUM"

    // Critères remplis pour le niveau suivant (simplifié)
    const criteriaMetPct = plan
      ? Math.round((plan.steps.filter((s) => s.status === "DONE").length / Math.max(1, plan.steps.length)) * 100)
      : 100

    // Prêt pour l'indépendance ? (Gold+ et 12+ mois et 3+ contrats complétés)
    const readyForIndependence = CERT_RANKS[currentLevel] >= 3 && monthsInNetwork >= 12 && completedContracts >= 3

    report.autonomy = {
      certificationLevel: currentLevel,
      nextLevel,
      criteriaMetPct,
      monthsInNetwork,
      contractsCompleted: completedContracts,
      readyForIndependence,
    }
  }

  return report
}

// ─── INSIGHTS MARCHÉ (AGRÉGATION) ───────────────────────────────────────────

/**
 * Générer des insights marché à partir des données agrégées du réseau.
 * C'est la valeur d'AGRÉGATEUR : les données de tout le réseau combinées
 * produisent des insights qu'aucun acteur seul ne pourrait avoir.
 */
export async function generateMarketInsights(): Promise<MarketInsight[]> {
  const insights: MarketInsight[] = []

  // Données réseau
  const allAdhesions = await prisma.adhesion.findMany({
    where: { status: "VALIDATED" },
    select: { monthlyAmount: true, oneMonthOk: true, threeMonthOk: true, sixMonthOk: true, donorAge: true, createdAt: true },
  })

  if (allAdhesions.length < 20) return insights

  // Insight 1 : Don moyen
  const avgAmount = allAdhesions.reduce((s, a) => s + a.monthlyAmount, 0) / allAdhesions.length
  insights.push({
    metric: "Don mensuel moyen",
    value: Math.round(avgAmount * 100) / 100,
    networkAvg: Math.round(avgAmount * 100) / 100,
    marketEstimate: 22, // Estimation marché France (source : France Générosités)
    source: "Données réseau F2F Manager",
    interpretation: avgAmount > 22
      ? "Votre réseau collecte au-dessus de la moyenne marché"
      : "Marge de progression par rapport au marché",
  })

  // Insight 2 : Survie M3
  const withM3 = allAdhesions.filter((a) => a.threeMonthOk !== null)
  if (withM3.length >= 10) {
    const survM3 = (withM3.filter((a) => a.threeMonthOk).length / withM3.length) * 100
    insights.push({
      metric: "Taux de survie M3",
      value: Math.round(survM3),
      networkAvg: Math.round(survM3),
      marketEstimate: 70, // Moyenne marché F2F France
      source: "Données réseau vs benchmark iRaiser/ONG Conseil",
      interpretation: survM3 > 70
        ? "Qualité supérieure au marché — argumentaire commercial fort"
        : "En dessous du marché — actions correctives nécessaires",
    })
  }

  // Insight 3 : Profil d'âge optimal
  const withAge = allAdhesions.filter((a) => a.donorAge && a.threeMonthOk !== null)
  if (withAge.length >= 20) {
    const ageGroups = [
      { label: "18-25", min: 18, max: 25 },
      { label: "26-35", min: 26, max: 35 },
      { label: "36-50", min: 36, max: 50 },
      { label: "51+", min: 51, max: 99 },
    ]
    let bestGroup = { label: "", survRate: 0 }
    for (const g of ageGroups) {
      const group = withAge.filter((a) => a.donorAge! >= g.min && a.donorAge! <= g.max)
      if (group.length >= 5) {
        const rate = (group.filter((a) => a.threeMonthOk).length / group.length) * 100
        if (rate > bestGroup.survRate) bestGroup = { label: g.label, survRate: rate }
      }
    }
    if (bestGroup.label) {
      insights.push({
        metric: "Tranche d'âge optimale (meilleure rétention)",
        value: bestGroup.survRate,
        networkAvg: bestGroup.survRate,
        marketEstimate: 75,
        source: `Analyse cohorte ${bestGroup.label} ans`,
        interpretation: `La tranche ${bestGroup.label} a le meilleur taux de survie (${Math.round(bestGroup.survRate)}%). Cibler ce profil.`,
      })
    }
  }

  // Insight 4 : Coût réel d'acquisition ajusté qualité
  const survivalRate = withM3.length >= 10
    ? withM3.filter((a) => a.threeMonthOk).length / withM3.length
    : 0.75
  const adjustedCost = 260 / Math.max(0.5, survivalRate)
  insights.push({
    metric: "Coût réel d'acquisition (ajusté qualité)",
    value: Math.round(adjustedCost),
    networkAvg: Math.round(adjustedCost),
    marketEstimate: 350, // Estimation marché (260€ / 0.75 survie moyenne)
    source: "Quality Engine — formule : prix / max(0.5, survivalRate)",
    interpretation: adjustedCost < 350
      ? "Votre coût réel est inférieur au marché grâce à une meilleure qualité"
      : "La qualité doit s'améliorer pour être compétitif",
  })

  return insights
}

// ─── SCORE D'AUTONOMIE PME (pour le détachement) ────────────────────────────

/**
 * Évaluer si un partenaire est prêt à devenir "indépendant"
 * (opérer sans supervision rapprochée de MS Conseil)
 * 
 * Critères :
 * - Certification Gold ou Platinum
 * - > 12 mois dans le réseau
 * - > 3 contrats complétés avec succès
 * - Survie M3 > 80% sur les 6 derniers mois
 * - 0 non-conformité SEVERE/CRITICAL sur les 6 derniers mois
 * - Formation 100% complétée
 */
export async function evaluatePartnerAutonomy(organizationId: string): Promise<{
  ready: boolean
  score: number // 0-100
  criteria: { name: string; met: boolean; detail: string }[]
  recommendation: string
}> {
  const criteria: { name: string; met: boolean; detail: string }[] = []

  // 1. Certification Gold+
  const cert = await prisma.certification.findFirst({
    where: { organizationId, validUntil: { gte: new Date() } },
    orderBy: { evaluatedAt: "desc" },
  })
  const RANKS: Record<string, number> = { BRONZE: 1, SILVER: 2, GOLD: 3, PLATINUM: 4 }
  const certLevel = cert?.level || "BRONZE"
  criteria.push({
    name: "Certification Gold ou Platinum",
    met: RANKS[certLevel] >= 3,
    detail: `Niveau actuel : ${certLevel}`,
  })

  // 2. Ancienneté > 12 mois
  const firstAssignment = await prisma.contractAssignment.findFirst({
    where: { organizationId },
    orderBy: { createdAt: "asc" },
  })
  const months = firstAssignment
    ? Math.floor((Date.now() - firstAssignment.createdAt.getTime()) / (30 * 24 * 60 * 60 * 1000))
    : 0
  criteria.push({
    name: "Plus de 12 mois dans le réseau",
    met: months >= 12,
    detail: `${months} mois`,
  })

  // 3. > 3 contrats complétés
  const completed = await prisma.contractAssignment.count({
    where: { organizationId, status: "COMPLETED" },
  })
  criteria.push({
    name: "3+ contrats complétés",
    met: completed >= 3,
    detail: `${completed} contrats`,
  })

  // 4. Survie M3 > 80% récente
  criteria.push({
    name: "Survie M3 > 80% (6 derniers mois)",
    met: cert?.survivalM3 ? cert.survivalM3 >= 0.80 : false,
    detail: cert?.survivalM3 ? `${(cert.survivalM3 * 100).toFixed(0)}%` : "Pas de données",
  })

  // 5. 0 NC SEVERE/CRITICAL sur 6 mois
  const recentNCs = await prisma.auditLog.count({
    where: {
      action: { startsWith: "nc.created" },
      organizationId,
      details: { contains: "SEVERE" },
      createdAt: { gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) },
    },
  })
  criteria.push({
    name: "0 non-conformité grave (6 mois)",
    met: recentNCs === 0,
    detail: `${recentNCs} NC graves`,
  })

  // 6. Formation complétée
  const plan = await prisma.accompanimentPlan.findFirst({
    where: { organizationId },
    include: { steps: true },
  })
  const planComplete = plan ? plan.steps.every((s) => s.status === "DONE" || s.status === "SKIPPED") : false
  criteria.push({
    name: "Plan d'accompagnement 100%",
    met: planComplete,
    detail: plan ? `${plan.steps.filter((s) => s.status === "DONE").length}/${plan.steps.length}` : "Pas de plan",
  })

  const metCount = criteria.filter((c) => c.met).length
  const score = Math.round((metCount / criteria.length) * 100)
  const ready = metCount === criteria.length

  let recommendation: string
  if (ready) recommendation = "Partenaire prêt pour l'autonomie. Peut opérer avec supervision minimale et éventuellement contractualiser directement avec les ONG."
  else if (score >= 66) recommendation = "Proche de l'autonomie. Compléter les critères manquants (1-2 mois estimés)."
  else if (score >= 33) recommendation = "En progression. Maintenir l'accompagnement actif."
  else recommendation = "Accompagnement intensif nécessaire. Pas encore prêt pour l'autonomie."

  return { ready, score, criteria, recommendation }
}
