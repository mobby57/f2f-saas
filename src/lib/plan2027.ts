/**
 * Plan opérationnel 2027 — MS Conseils / F2F Manager
 *
 * Objectifs terrain :
 * - Greenpeace : 1 500 PA (jan → déc 2027) = 125 PA/mois
 * - Médecins du Monde : 1 500 PA (avr → déc 2027) = 167 PA/mois
 */

export interface CampaignPlan {
  name: string
  client: string
  startMonth: number // 1-12
  endMonth: number
  targetPA: number
  revenuePerPA: number
  orgShare: number
  agencyMargin: number
}

export const PLAN_2027: CampaignPlan[] = [
  {
    name: "Greenpeace France 2027",
    client: "Greenpeace",
    startMonth: 1,
    endMonth: 12,
    targetPA: 1500,
    revenuePerPA: 260,
    orgShare: 230,
    agencyMargin: 30,
  },
  {
    name: "Médecins du Monde PAP 2027",
    client: "Médecins du Monde",
    startMonth: 4, // Démarrage avril
    endMonth: 12,
    targetPA: 1500,
    revenuePerPA: 260,
    orgShare: 230,
    agencyMargin: 30,
  },
]

export interface MonthlyProjection {
  month: number
  monthLabel: string
  greenpeace: number
  mdm: number
  totalPA: number
  totalRevenue: number
  totalMargin: number
  cumulPA: number
  cumulRevenue: number
  cumulMargin: number
}

/**
 * Génère la projection mensuelle 2027
 */
export function generateProjection2027(): MonthlyProjection[] {
  const months = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
  ]

  const gpMonthlyTarget = Math.round(1500 / 12) // 125/mois
  const mdmMonthlyTarget = Math.round(1500 / 9) // 167/mois

  let cumulPA = 0
  let cumulRevenue = 0
  let cumulMargin = 0

  return months.map((label, i) => {
    const month = i + 1
    const gp = gpMonthlyTarget
    const mdm = month >= 4 ? mdmMonthlyTarget : 0
    const totalPA = gp + mdm
    const totalRevenue = totalPA * 260
    const totalMargin = totalPA * 30

    cumulPA += totalPA
    cumulRevenue += totalRevenue
    cumulMargin += totalMargin

    return {
      month,
      monthLabel: label,
      greenpeace: gp,
      mdm,
      totalPA,
      totalRevenue,
      totalMargin,
      cumulPA,
      cumulRevenue,
      cumulMargin,
    }
  })
}

/**
 * Résumé annuel
 */
export function getAnnualSummary() {
  const projection = generateProjection2027()
  const last = projection[projection.length - 1]

  return {
    totalPA: last.cumulPA,
    totalRevenue: last.cumulRevenue,
    totalMargin: last.cumulMargin,
    totalOrgShare: last.cumulRevenue - last.cumulMargin,
    campaigns: PLAN_2027.length,
    avgMonthlyPA: Math.round(last.cumulPA / 12),
    avgMonthlyRevenue: Math.round(last.cumulRevenue / 12),
    peakMonth: projection.reduce((max, m) => m.totalPA > max.totalPA ? m : max).monthLabel,
  }
}
