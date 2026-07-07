/**
 * Certification & Quality Adjustment Service
 *
 * Gère les niveaux de certification des partenaires (Bronze → Platinum)
 * et calcule les bonus/malus qualité appliqués sur les factures.
 */

// ─── TYPES ──────────────────────────────────────────────────────────────────

export type CertificationLevel = "BRONZE" | "SILVER" | "GOLD" | "PLATINUM"

export type AdjustmentType =
  | "BONUS_M3"
  | "BONUS_M6"
  | "BONUS_M12"
  | "PENALTY_M1"
  | "PENALTY_M3"
  | "PENALTY_M6"

export interface CertificationCriteria {
  level: CertificationLevel
  minMonths: number // Ancienneté minimale dans le réseau
  minSurvivalM3: number | null
  minSurvivalM6: number | null
  minSurvivalM12: number | null
  minComplianceRate: number | null
  minAuditScore: number | null
}

export interface CertificationEvaluation {
  organizationId: string
  currentLevel: CertificationLevel
  recommendedLevel: CertificationLevel
  criteria: Record<string, { value: number | null; threshold: number | null; met: boolean }>
  eligible: boolean
  missingCriteria: string[]
}

export interface BonusRule {
  type: AdjustmentType
  metric: "survivalM3" | "survivalM6" | "survivalM12"
  threshold: number // Seuil pour déclencher le bonus
  amountPerAdhesion: number // € par adhésion éligible
}

export interface PenaltyRule {
  type: AdjustmentType
  metric: "attritionM1" | "attritionM3" | "attritionM6"
  threshold: number // Seuil au-delà duquel la pénalité s'applique
  amountPerAdhesion: number // € par adhésion excédentaire
}

export interface AdjustmentCalculation {
  type: AdjustmentType
  adhesionCount: number
  eligibleCount: number
  rateUsed: number
  thresholdUsed: number
  amountPerUnit: number
  totalAmount: number
}

export interface MonthlyAdjustmentResult {
  organizationId: string
  period: string
  bonuses: AdjustmentCalculation[]
  penalties: AdjustmentCalculation[]
  netAmount: number // Positif = bonus net, négatif = pénalité nette
}

// ─── CONFIGURATION ──────────────────────────────────────────────────────────

export const CERTIFICATION_CRITERIA: CertificationCriteria[] = [
  {
    level: "BRONZE",
    minMonths: 3,
    minSurvivalM3: 0.70,
    minSurvivalM6: null,
    minSurvivalM12: null,
    minComplianceRate: 0.90,
    minAuditScore: null,
  },
  {
    level: "SILVER",
    minMonths: 6,
    minSurvivalM3: 0.78,
    minSurvivalM6: 0.68,
    minSurvivalM12: null,
    minComplianceRate: 0.95,
    minAuditScore: 60,
  },
  {
    level: "GOLD",
    minMonths: 12,
    minSurvivalM3: 0.82,
    minSurvivalM6: 0.75,
    minSurvivalM12: 0.62,
    minComplianceRate: 0.98,
    minAuditScore: 75,
  },
  {
    level: "PLATINUM",
    minMonths: 24,
    minSurvivalM3: 0.88,
    minSurvivalM6: 0.80,
    minSurvivalM12: 0.68,
    minComplianceRate: 0.99,
    minAuditScore: 85,
  },
]

export const BONUS_RULES: BonusRule[] = [
  { type: "BONUS_M3", metric: "survivalM3", threshold: 0.85, amountPerAdhesion: 10 },
  { type: "BONUS_M6", metric: "survivalM6", threshold: 0.75, amountPerAdhesion: 15 },
  { type: "BONUS_M12", metric: "survivalM12", threshold: 0.65, amountPerAdhesion: 20 },
]

export const PENALTY_RULES: PenaltyRule[] = [
  { type: "PENALTY_M1", metric: "attritionM1", threshold: 0.15, amountPerAdhesion: 20 },
  { type: "PENALTY_M3", metric: "attritionM3", threshold: 0.25, amountPerAdhesion: 35 },
  { type: "PENALTY_M6", metric: "attritionM6", threshold: 0.35, amountPerAdhesion: 50 },
]

// ─── CERTIFICATION EVALUATION ───────────────────────────────────────────────

/**
 * Évalue le niveau de certification recommandé pour une organisation
 * en fonction de ses métriques actuelles.
 */
export function evaluateCertification(params: {
  organizationId: string
  monthsInNetwork: number
  survivalM3: number | null
  survivalM6: number | null
  survivalM12: number | null
  complianceRate: number | null
  auditScore: number | null
  currentLevel?: CertificationLevel
}): CertificationEvaluation {
  const {
    organizationId,
    monthsInNetwork,
    survivalM3,
    survivalM6,
    survivalM12,
    complianceRate,
    auditScore,
    currentLevel = "BRONZE",
  } = params

  let recommendedLevel: CertificationLevel = "BRONZE"
  const missingCriteria: string[] = []

  // On parcourt du plus haut au plus bas pour trouver le niveau maximal atteint
  const levels: CertificationLevel[] = ["PLATINUM", "GOLD", "SILVER", "BRONZE"]

  for (const level of levels) {
    const criteria = CERTIFICATION_CRITERIA.find((c) => c.level === level)!
    const met = checkCriteria(criteria, {
      monthsInNetwork,
      survivalM3,
      survivalM6,
      survivalM12,
      complianceRate,
      auditScore,
    })

    if (met.allMet) {
      recommendedLevel = level
      break
    }

    // Si c'est le niveau au-dessus du niveau actuel, noter les critères manquants
    if (level === getNextLevel(currentLevel)) {
      missingCriteria.push(...met.missing)
    }
  }

  const criteriaDetails: Record<string, { value: number | null; threshold: number | null; met: boolean }> = {
    monthsInNetwork: {
      value: monthsInNetwork,
      threshold: CERTIFICATION_CRITERIA.find((c) => c.level === recommendedLevel)?.minMonths ?? null,
      met: true,
    },
    survivalM3: {
      value: survivalM3,
      threshold: CERTIFICATION_CRITERIA.find((c) => c.level === recommendedLevel)?.minSurvivalM3 ?? null,
      met: survivalM3 !== null && (CERTIFICATION_CRITERIA.find((c) => c.level === recommendedLevel)?.minSurvivalM3 === null || survivalM3 >= (CERTIFICATION_CRITERIA.find((c) => c.level === recommendedLevel)?.minSurvivalM3 ?? 0)),
    },
    survivalM6: {
      value: survivalM6,
      threshold: CERTIFICATION_CRITERIA.find((c) => c.level === recommendedLevel)?.minSurvivalM6 ?? null,
      met: survivalM6 !== null || CERTIFICATION_CRITERIA.find((c) => c.level === recommendedLevel)?.minSurvivalM6 === null,
    },
    survivalM12: {
      value: survivalM12,
      threshold: CERTIFICATION_CRITERIA.find((c) => c.level === recommendedLevel)?.minSurvivalM12 ?? null,
      met: survivalM12 !== null || CERTIFICATION_CRITERIA.find((c) => c.level === recommendedLevel)?.minSurvivalM12 === null,
    },
    complianceRate: {
      value: complianceRate,
      threshold: CERTIFICATION_CRITERIA.find((c) => c.level === recommendedLevel)?.minComplianceRate ?? null,
      met: complianceRate !== null && (CERTIFICATION_CRITERIA.find((c) => c.level === recommendedLevel)?.minComplianceRate === null || complianceRate >= (CERTIFICATION_CRITERIA.find((c) => c.level === recommendedLevel)?.minComplianceRate ?? 0)),
    },
    auditScore: {
      value: auditScore,
      threshold: CERTIFICATION_CRITERIA.find((c) => c.level === recommendedLevel)?.minAuditScore ?? null,
      met: auditScore !== null || CERTIFICATION_CRITERIA.find((c) => c.level === recommendedLevel)?.minAuditScore === null,
    },
  }

  return {
    organizationId,
    currentLevel,
    recommendedLevel,
    criteria: criteriaDetails,
    eligible: recommendedLevel !== currentLevel && levelRank(recommendedLevel) > levelRank(currentLevel),
    missingCriteria,
  }
}

// ─── BONUS / MALUS CALCULATION ──────────────────────────────────────────────

/**
 * Calcule les bonus et pénalités pour une organisation sur un mois donné.
 * 
 * Les bonus sont calculés sur les adhésions dont le taux de survie dépasse les seuils d'excellence.
 * Les pénalités ne s'appliquent qu'aux adhésions excédant les seuils de tolérance.
 */
export function calculateMonthlyAdjustments(params: {
  organizationId: string
  period: string // "2026-07"
  totalAdhesions: number
  // Taux de survie mesurés pour les adhésions de cette période
  survivalM3: number | null
  survivalM6: number | null
  survivalM12: number | null
  // Taux d'attrition mesurés
  attritionM1: number | null
  attritionM3: number | null
  attritionM6: number | null
}): MonthlyAdjustmentResult {
  const {
    organizationId,
    period,
    totalAdhesions,
    survivalM3,
    survivalM6,
    survivalM12,
    attritionM1,
    attritionM3,
    attritionM6,
  } = params

  const bonuses: AdjustmentCalculation[] = []
  const penalties: AdjustmentCalculation[] = []

  // Calcul des bonus
  for (const rule of BONUS_RULES) {
    const rate = getMetricValue(rule.metric, { survivalM3, survivalM6, survivalM12 })
    if (rate === null) continue
    if (rate >= rule.threshold) {
      // Toutes les adhésions bénéficient du bonus si le taux global dépasse le seuil
      const eligible = totalAdhesions
      bonuses.push({
        type: rule.type,
        adhesionCount: totalAdhesions,
        eligibleCount: eligible,
        rateUsed: rate,
        thresholdUsed: rule.threshold,
        amountPerUnit: rule.amountPerAdhesion,
        totalAmount: eligible * rule.amountPerAdhesion,
      })
    }
  }

  // Calcul des pénalités
  for (const rule of PENALTY_RULES) {
    const rate = getAttritionValue(rule.metric, { attritionM1, attritionM3, attritionM6 })
    if (rate === null) continue
    if (rate > rule.threshold) {
      // Seules les adhésions excédant le seuil sont pénalisées
      const excessRate = rate - rule.threshold
      const eligibleCount = Math.ceil(totalAdhesions * excessRate)
      penalties.push({
        type: rule.type,
        adhesionCount: totalAdhesions,
        eligibleCount,
        rateUsed: rate,
        thresholdUsed: rule.threshold,
        amountPerUnit: rule.amountPerAdhesion,
        totalAmount: -(eligibleCount * rule.amountPerAdhesion),
      })
    }
  }

  const bonusTotal = bonuses.reduce((sum, b) => sum + b.totalAmount, 0)
  const penaltyTotal = penalties.reduce((sum, p) => sum + p.totalAmount, 0)

  return {
    organizationId,
    period,
    bonuses,
    penalties,
    netAmount: bonusTotal + penaltyTotal,
  }
}

// ─── HELPERS ────────────────────────────────────────────────────────────────

function levelRank(level: CertificationLevel): number {
  const ranks: Record<CertificationLevel, number> = {
    BRONZE: 1,
    SILVER: 2,
    GOLD: 3,
    PLATINUM: 4,
  }
  return ranks[level]
}

function getNextLevel(current: CertificationLevel): CertificationLevel | null {
  const progression: Record<CertificationLevel, CertificationLevel | null> = {
    BRONZE: "SILVER",
    SILVER: "GOLD",
    GOLD: "PLATINUM",
    PLATINUM: null,
  }
  return progression[current] ?? null
}

function checkCriteria(
  criteria: CertificationCriteria,
  values: {
    monthsInNetwork: number
    survivalM3: number | null
    survivalM6: number | null
    survivalM12: number | null
    complianceRate: number | null
    auditScore: number | null
  }
): { allMet: boolean; missing: string[] } {
  const missing: string[] = []

  if (values.monthsInNetwork < criteria.minMonths) {
    missing.push(`Ancienneté : ${values.monthsInNetwork} mois (min ${criteria.minMonths})`)
  }
  if (criteria.minSurvivalM3 !== null && (values.survivalM3 === null || values.survivalM3 < criteria.minSurvivalM3)) {
    missing.push(`Survie M+3 : ${formatPct(values.survivalM3)} (min ${formatPct(criteria.minSurvivalM3)})`)
  }
  if (criteria.minSurvivalM6 !== null && (values.survivalM6 === null || values.survivalM6 < criteria.minSurvivalM6)) {
    missing.push(`Survie M+6 : ${formatPct(values.survivalM6)} (min ${formatPct(criteria.minSurvivalM6)})`)
  }
  if (criteria.minSurvivalM12 !== null && (values.survivalM12 === null || values.survivalM12 < criteria.minSurvivalM12)) {
    missing.push(`Survie M+12 : ${formatPct(values.survivalM12)} (min ${formatPct(criteria.minSurvivalM12)})`)
  }
  if (criteria.minComplianceRate !== null && (values.complianceRate === null || values.complianceRate < criteria.minComplianceRate)) {
    missing.push(`Conformité : ${formatPct(values.complianceRate)} (min ${formatPct(criteria.minComplianceRate)})`)
  }
  if (criteria.minAuditScore !== null && (values.auditScore === null || values.auditScore < criteria.minAuditScore)) {
    missing.push(`Audit : ${values.auditScore ?? "N/A"}/100 (min ${criteria.minAuditScore})`)
  }

  return { allMet: missing.length === 0, missing }
}

function getMetricValue(
  metric: "survivalM3" | "survivalM6" | "survivalM12",
  values: { survivalM3: number | null; survivalM6: number | null; survivalM12: number | null }
): number | null {
  return values[metric]
}

function getAttritionValue(
  metric: "attritionM1" | "attritionM3" | "attritionM6",
  values: { attritionM1: number | null; attritionM3: number | null; attritionM6: number | null }
): number | null {
  return values[metric]
}

function formatPct(value: number | null): string {
  if (value === null) return "N/A"
  return `${(value * 100).toFixed(0)} %`
}

/**
 * Retourne le libellé humain d'un niveau de certification.
 */
export function getCertificationLabel(level: CertificationLevel): string {
  const labels: Record<CertificationLevel, string> = {
    BRONZE: "Bronze",
    SILVER: "Silver",
    GOLD: "Gold",
    PLATINUM: "Platinum",
  }
  return labels[level]
}

/**
 * Retourne la couleur associée à un niveau de certification.
 */
export function getCertificationColor(level: CertificationLevel): string {
  const colors: Record<CertificationLevel, string> = {
    BRONZE: "#CD7F32",
    SILVER: "#C0C0C0",
    GOLD: "#FFD700",
    PLATINUM: "#E5E4E2",
  }
  return colors[level]
}
