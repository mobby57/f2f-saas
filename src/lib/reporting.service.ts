/**
 * Automated Reporting Service
 * 
 * Référence : Livre Blanc §7.10 — Rapports automatiques multi-niveaux
 * 
 * Rapports générés automatiquement :
 * - Mensuel qualité (Admin + ONG) : KPIs, survie, benchmark
 * - Trimestriel certification (Partenaires) : niveau, progression, next level
 * - Mensuel performance réseau (Admin) : vue globale
 * 
 * Format : JSON (pour dashboard) + envoi email résumé
 */

import { prisma } from "./prisma"
import { calculateRetrocessionTier } from "./progressive-retrocession.service"

export interface MonthlyQualityReport {
  period: string
  organization: { id: string; name: string }
  kpis: {
    totalAdhesions: number
    validatedAdhesions: number
    rejectedAdhesions: number
    validationRate: number
    survivalM1: number | null
    survivalM3: number | null
    survivalM6: number | null
    averageMonthlyAmount: number
  }
  quality: {
    overallScore: number
    trend: "improving" | "stable" | "declining"
    riskLevel: "LOW" | "MEDIUM" | "HIGH"
  }
  financial: {
    retrocessionTier: string
    retrocessionRate: number
    totalRetrocession: number
    bonusMalus: number
    netEarnings: number
  }
  comparison: {
    vsNetworkMedian: { metric: string; value: number; median: number; delta: number }[]
  }
}

export interface NetworkReport {
  period: string
  network: {
    totalPartners: number
    activePartners: number
    totalAdhesions: number
    totalRevenue: number
    totalMargin: number
    averageSurvivalM3: number | null
  }
  byPartner: {
    name: string
    adhesions: number
    survivalM3: number | null
    certification: string | null
    retrocessionTier: string
    netEarnings: number
  }[]
  alerts: { org: string; type: string; message: string }[]
}

/**
 * Générer le rapport mensuel qualité pour un partenaire
 */
export async function generateMonthlyPartnerReport(
  organizationId: string,
  periodMonth: Date = new Date()
): Promise<MonthlyQualityReport> {
  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: organizationId },
    select: { id: true, name: true },
  })

  const period = `${periodMonth.getFullYear()}-${String(periodMonth.getMonth() + 1).padStart(2, "0")}`
  const monthStart = new Date(periodMonth.getFullYear(), periodMonth.getMonth(), 1)
  const monthEnd = new Date(periodMonth.getFullYear(), periodMonth.getMonth() + 1, 0, 23, 59, 59)

  // Adhésions du mois
  const adhesions = await prisma.adhesion.findMany({
    where: {
      campaign: { organizationId },
      createdAt: { gte: monthStart, lte: monthEnd },
    },
    select: {
      status: true,
      monthlyAmount: true,
      oneMonthOk: true,
      threeMonthOk: true,
      sixMonthOk: true,
    },
  })

  const total = adhesions.length
  const validated = adhesions.filter((a) => a.status === "VALIDATED").length
  const rejected = adhesions.filter((a) => a.status === "REJECTED").length
  const validationRate = total > 0 ? (validated / total) * 100 : 0

  // Survie (sur toutes les adhésions, pas juste ce mois)
  const allAdhesions = await prisma.adhesion.findMany({
    where: { campaign: { organizationId }, status: "VALIDATED" },
    select: { oneMonthOk: true, threeMonthOk: true, sixMonthOk: true },
  })

  const withM1 = allAdhesions.filter((a) => a.oneMonthOk !== null)
  const withM3 = allAdhesions.filter((a) => a.threeMonthOk !== null)
  const withM6 = allAdhesions.filter((a) => a.sixMonthOk !== null)

  const survivalM1 = withM1.length >= 5 ? (withM1.filter((a) => a.oneMonthOk).length / withM1.length) * 100 : null
  const survivalM3 = withM3.length >= 5 ? (withM3.filter((a) => a.threeMonthOk).length / withM3.length) * 100 : null
  const survivalM6 = withM6.length >= 5 ? (withM6.filter((a) => a.sixMonthOk).length / withM6.length) * 100 : null

  const avgAmount = adhesions.length > 0
    ? adhesions.reduce((s, a) => s + a.monthlyAmount, 0) / adhesions.length
    : 0

  // Score qualité global (survie pondérée)
  const scores = [survivalM1, survivalM3, survivalM6].filter((s) => s !== null) as number[]
  const overallScore = scores.length > 0 ? Math.round(scores.reduce((s, v) => s + v, 0) / scores.length) : 50
  const riskLevel = overallScore >= 75 ? "LOW" : overallScore >= 55 ? "MEDIUM" : "HIGH"

  // Financier
  const { tier, rate } = calculateRetrocessionTier(validated)
  const totalRetrocession = validated * rate

  // Bonus/malus du mois
  const adjustments = await prisma.qualityAdjustment.findMany({
    where: { organizationId, period, status: { in: ["CALCULATED", "APPROVED"] } },
  })
  const bonusMalus = adjustments.reduce((s, a) => s + a.totalAmount, 0)

  // Benchmark réseau (médiane)
  const networkOrgs = await prisma.organization.findMany({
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

  const networkM3Rates = networkOrgs.map((o) => {
    const all = o.campaigns.flatMap((c) => c.adhesions)
    return all.length > 0 ? (all.filter((a) => a.threeMonthOk).length / all.length) * 100 : null
  }).filter((r) => r !== null) as number[]

  const medianM3 = networkM3Rates.length > 0
    ? networkM3Rates.sort((a, b) => a - b)[Math.floor(networkM3Rates.length / 2)]
    : 0

  return {
    period,
    organization: org,
    kpis: {
      totalAdhesions: total,
      validatedAdhesions: validated,
      rejectedAdhesions: rejected,
      validationRate: Math.round(validationRate),
      survivalM1: survivalM1 ? Math.round(survivalM1) : null,
      survivalM3: survivalM3 ? Math.round(survivalM3) : null,
      survivalM6: survivalM6 ? Math.round(survivalM6) : null,
      averageMonthlyAmount: Math.round(avgAmount * 100) / 100,
    },
    quality: {
      overallScore,
      trend: overallScore >= 70 ? "improving" : overallScore >= 55 ? "stable" : "declining",
      riskLevel,
    },
    financial: {
      retrocessionTier: tier,
      retrocessionRate: rate,
      totalRetrocession,
      bonusMalus,
      netEarnings: totalRetrocession + bonusMalus,
    },
    comparison: {
      vsNetworkMedian: [
        {
          metric: "Survie M3",
          value: survivalM3 || 0,
          median: medianM3,
          delta: (survivalM3 || 0) - medianM3,
        },
      ],
    },
  }
}

/**
 * Générer le rapport réseau global (pour Admin / MS Conseil)
 */
export async function generateNetworkReport(
  periodMonth: Date = new Date()
): Promise<NetworkReport> {
  const period = `${periodMonth.getFullYear()}-${String(periodMonth.getMonth() + 1).padStart(2, "0")}`
  const monthStart = new Date(periodMonth.getFullYear(), periodMonth.getMonth(), 1)
  const monthEnd = new Date(periodMonth.getFullYear(), periodMonth.getMonth() + 1, 0, 23, 59, 59)

  const orgs = await prisma.organization.findMany({
    where: { contractAssignments: { some: { status: "ACTIVE" } } },
    include: {
      campaigns: {
        include: {
          adhesions: {
            where: { createdAt: { gte: monthStart, lte: monthEnd } },
            select: { status: true, monthlyAmount: true },
          },
        },
      },
      contractAssignments: { where: { status: "ACTIVE" } },
    },
  })

  // Certifications
  const certs = await prisma.certification.findMany({
    where: { validUntil: { gte: new Date() } },
    orderBy: { evaluatedAt: "desc" },
  })
  const certByOrg = new Map<string, string>()
  for (const c of certs) {
    if (!certByOrg.has(c.organizationId)) certByOrg.set(c.organizationId, c.level)
  }

  let totalAdhesions = 0
  let totalRevenue = 0
  let totalMargin = 0
  const byPartner: NetworkReport["byPartner"] = []

  for (const org of orgs) {
    const adhesions = org.campaigns.flatMap((c) => c.adhesions)
    const validated = adhesions.filter((a) => a.status === "VALIDATED").length
    totalAdhesions += validated

    const { tier, rate } = calculateRetrocessionTier(validated)
    const revenue = validated * 260
    const retro = validated * rate
    const margin = revenue - retro

    totalRevenue += revenue
    totalMargin += margin

    byPartner.push({
      name: org.name,
      adhesions: validated,
      survivalM3: null, // Serait calculé avec données complètes
      certification: certByOrg.get(org.id) || null,
      retrocessionTier: tier,
      netEarnings: retro,
    })
  }

  // Alertes du mois (NC non résolues)
  const alerts: NetworkReport["alerts"] = []
  const openNCs = await prisma.auditLog.findMany({
    where: {
      action: { startsWith: "nc.created" },
      createdAt: { gte: monthStart },
    },
    take: 10,
    orderBy: { createdAt: "desc" },
  })
  for (const nc of openNCs) {
    let d: any = {}
    try { d = JSON.parse(nc.details || "{}") } catch {}
    if (d.status !== "CLOSED" && d.status !== "VERIFIED") {
      alerts.push({
        org: nc.organizationId || "—",
        type: d.severity || "MINOR",
        message: d.title || "Non-conformité ouverte",
      })
    }
  }

  return {
    period,
    network: {
      totalPartners: orgs.length,
      activePartners: orgs.filter((o) => o.contractAssignments.length > 0).length,
      totalAdhesions,
      totalRevenue,
      totalMargin,
      averageSurvivalM3: null,
    },
    byPartner: byPartner.sort((a, b) => b.adhesions - a.adhesions),
    alerts,
  }
}
