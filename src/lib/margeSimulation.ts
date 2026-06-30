/**
 * Simulation Marge Réelle — F2F Business Model
 *
 * Calcule la marge réelle en tenant compte de :
 * - Coût terrain (prestataire + charges)
 * - Attrition (perte de valeur dans le temps)
 * - Coûts fixes (bureau, logiciel, management)
 * - Commission plateforme SaaS
 */

export interface MargeInput {
  // Pricing client
  revenuePerAdhesion: number // ex: 260€

  // Coûts directs terrain
  costPerRecruiter: number // coût journalier recruteur (ex: 130€)
  adhesionsPerRecruiterPerDay: number // productivité (ex: 3)
  teamOverheadPerDay: number // transport, matériel, etc. (ex: 20€)

  // Attrition
  attritionRate1M: number // % d'adhésions perdues à 1 mois (ex: 0.12)
  attritionRate3M: number // % cumulé à 3 mois (ex: 0.20)
  attritionRate6M: number // % cumulé à 6 mois (ex: 0.30)
  attritionRate12M: number // % cumulé à 12 mois (ex: 0.40)

  // Pénalités client (si attrition > seuil)
  penaltyThreshold: number // ex: 0.25 (25% attrition)
  penaltyPerAdhesion: number // ex: 50€ par adhésion perdue au-delà du seuil

  // Coûts fixes mensuels
  fixedCostsMonthly: number // bureau, management, admin (ex: 8000€)
  saasSubscription: number // coût logiciel mensuel (ex: 499€)

  // Volume
  adhesionsPerMonth: number // volume mensuel visé
  months: number // durée simulation
}

export interface MargeResult {
  // Par adhésion
  revenuePerAdhesion: number
  directCostPerAdhesion: number
  indirectCostPerAdhesion: number
  attritionCostPerAdhesion: number
  netMarginPerAdhesion: number
  marginRate: number // en %

  // Mensuel
  monthlyRevenue: number
  monthlyDirectCosts: number
  monthlyIndirectCosts: number
  monthlyAttritionPenalty: number
  monthlyNetMargin: number

  // Période complète
  totalRevenue: number
  totalCosts: number
  totalNetMargin: number
  totalMarginRate: number

  // Métriques avancées
  breakEvenAdhesions: number // nb adhésions pour couvrir les coûts fixes
  qualityAdjustedMargin: number // marge ajustée par la qualité
  riskScore: "LOW" | "MEDIUM" | "HIGH"
}

export function simulateMarge(input: MargeInput): MargeResult {
  const {
    revenuePerAdhesion,
    costPerRecruiter,
    adhesionsPerRecruiterPerDay,
    teamOverheadPerDay,
    attritionRate1M,
    attritionRate3M,
    attritionRate6M,
    attritionRate12M,
    penaltyThreshold,
    penaltyPerAdhesion,
    fixedCostsMonthly,
    saasSubscription,
    adhesionsPerMonth,
    months,
  } = input

  // Coût direct par adhésion
  const directCostPerAdhesion =
    costPerRecruiter / adhesionsPerRecruiterPerDay + teamOverheadPerDay / adhesionsPerRecruiterPerDay

  // Coûts indirects répartis
  const totalIndirectMonthly = fixedCostsMonthly + saasSubscription
  const indirectCostPerAdhesion = totalIndirectMonthly / Math.max(1, adhesionsPerMonth)

  // Coût attrition (pénalités si dépassement seuil)
  const avgAttrition = (attritionRate1M + attritionRate3M + attritionRate6M + attritionRate12M) / 4
  const excessAttrition = Math.max(0, avgAttrition - penaltyThreshold)
  const attritionCostPerAdhesion = excessAttrition * penaltyPerAdhesion

  // Marge nette par adhésion
  const netMarginPerAdhesion =
    revenuePerAdhesion - directCostPerAdhesion - indirectCostPerAdhesion - attritionCostPerAdhesion
  const marginRate = (netMarginPerAdhesion / revenuePerAdhesion) * 100

  // Mensuel
  const monthlyRevenue = revenuePerAdhesion * adhesionsPerMonth
  const monthlyDirectCosts = directCostPerAdhesion * adhesionsPerMonth
  const monthlyIndirectCosts = totalIndirectMonthly
  const monthlyAttritionPenalty = attritionCostPerAdhesion * adhesionsPerMonth
  const monthlyNetMargin = monthlyRevenue - monthlyDirectCosts - monthlyIndirectCosts - monthlyAttritionPenalty

  // Période
  const totalRevenue = monthlyRevenue * months
  const totalCosts = (monthlyDirectCosts + monthlyIndirectCosts + monthlyAttritionPenalty) * months
  const totalNetMargin = totalRevenue - totalCosts
  const totalMarginRate = (totalNetMargin / totalRevenue) * 100

  // Break-even
  const breakEvenAdhesions = Math.ceil(
    totalIndirectMonthly / (revenuePerAdhesion - directCostPerAdhesion - attritionCostPerAdhesion)
  )

  // Quality-adjusted margin (survie pondérée)
  const avgSurvival = 1 - avgAttrition
  const qualityAdjustedMargin = netMarginPerAdhesion * avgSurvival

  // Risk assessment
  const riskScore: MargeResult["riskScore"] =
    marginRate < 5 ? "HIGH" : marginRate < 12 ? "MEDIUM" : "LOW"

  return {
    revenuePerAdhesion,
    directCostPerAdhesion,
    indirectCostPerAdhesion,
    attritionCostPerAdhesion,
    netMarginPerAdhesion,
    marginRate,
    monthlyRevenue,
    monthlyDirectCosts,
    monthlyIndirectCosts,
    monthlyAttritionPenalty,
    monthlyNetMargin,
    totalRevenue,
    totalCosts,
    totalNetMargin,
    totalMarginRate,
    breakEvenAdhesions,
    qualityAdjustedMargin,
    riskScore,
  }
}

// ─── SCÉNARIOS PRÉDÉFINIS ───────────────────────────────────────────────────────

export const SCENARIOS: Record<string, MargeInput> = {
  conservateur: {
    revenuePerAdhesion: 260,
    costPerRecruiter: 140,
    adhesionsPerRecruiterPerDay: 2.5,
    teamOverheadPerDay: 25,
    attritionRate1M: 0.15,
    attritionRate3M: 0.25,
    attritionRate6M: 0.35,
    attritionRate12M: 0.45,
    penaltyThreshold: 0.25,
    penaltyPerAdhesion: 50,
    fixedCostsMonthly: 10000,
    saasSubscription: 499,
    adhesionsPerMonth: 80,
    months: 12,
  },
  optimiste: {
    revenuePerAdhesion: 260,
    costPerRecruiter: 130,
    adhesionsPerRecruiterPerDay: 3.5,
    teamOverheadPerDay: 20,
    attritionRate1M: 0.10,
    attritionRate3M: 0.18,
    attritionRate6M: 0.25,
    attritionRate12M: 0.32,
    penaltyThreshold: 0.25,
    penaltyPerAdhesion: 50,
    fixedCostsMonthly: 8000,
    saasSubscription: 499,
    adhesionsPerMonth: 120,
    months: 12,
  },
  stresse: {
    revenuePerAdhesion: 260,
    costPerRecruiter: 150,
    adhesionsPerRecruiterPerDay: 2,
    teamOverheadPerDay: 30,
    attritionRate1M: 0.20,
    attritionRate3M: 0.35,
    attritionRate6M: 0.45,
    attritionRate12M: 0.55,
    penaltyThreshold: 0.25,
    penaltyPerAdhesion: 60,
    fixedCostsMonthly: 12000,
    saasSubscription: 499,
    adhesionsPerMonth: 60,
    months: 12,
  },
}
