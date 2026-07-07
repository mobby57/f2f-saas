/**
 * Mission Reporting Service
 *
 * Génère les KPIs par mission conformes aux exigences des cahiers des charges
 * des grandes ONG (Greenpeace, MSF, MDM, etc.) :
 *
 * - Nombre d'adhésions par mission
 * - Taux par heure de recrutement
 * - Heures de recrutement (déclaration CNFF)
 * - Don moyen
 * - Âge moyen et médian
 * - Tranche d'âge (% 18-25 ans)
 * - Pré-attrition (signatures vs 1ers prélèvements réussis)
 * - Attrition à 1, 3, 6 mois et 1 an
 */

export interface MissionReportKPIs {
  missionId: string
  missionDate: string
  location: string
  missionType: string
  region: string | null
  campaignName: string
  teamName: string

  // Volume
  totalSignatures: number
  validatedAdhesions: number
  rejectedAdhesions: number
  cancelledAdhesions: number

  // Productivité
  totalRecruitmentHours: number // Heures de recrutement (check-in → check-out)
  adhesionsPerHour: number // Taux par heure
  recruitersCount: number

  // Financier
  averageDonation: number // Don moyen (€/mois)
  medianDonation: number

  // Démographie
  averageAge: number | null
  medianAge: number | null
  ageUnder25Percent: number | null // % de 18-25 ans (cible < 35%)
  age30to75Percent: number | null // % de 30-75 ans (audience prioritaire)

  // Qualité
  preAttritionRate: number | null // Signatures → 1er prélèvement (cible < 14%)
  attritionM1: number | null // Attrition à 1 mois (cible < 18%)
  attritionM3: number | null
  attritionM6: number | null
  attritionM12: number | null // Attrition à 1 an (cible < 20%)
}

export interface WeeklyReport {
  weekNumber: number
  startDate: string
  endDate: string
  missions: MissionReportKPIs[]
  totals: {
    signatures: number
    validated: number
    hours: number
    adhesionsPerHour: number
    averageDonation: number
    averageAge: number | null
    ageUnder25Percent: number | null
    preAttritionRate: number | null
  }
}

export interface CampaignSummaryReport {
  campaignId: string
  campaignName: string
  client: string
  period: { start: string; end: string }
  objectivePA: number
  achievedPA: number
  achievementRate: number

  // Agrégats
  totalMissions: number
  totalHours: number
  totalRecruiters: number
  globalAdhesionsPerHour: number
  globalAverageDonation: number
  globalAverageAge: number | null
  globalAgeUnder25: number | null

  // Qualité globale
  globalPreAttrition: number | null
  globalAttritionM1: number | null
  globalAttritionM3: number | null
  globalAttritionM6: number | null
  globalAttritionM12: number | null

  // Par type de mission
  byMissionType: Record<string, {
    missions: number
    adhesions: number
    hours: number
    adhesionsPerHour: number
  }>
}

// ─── CALCUL DES KPIs ────────────────────────────────────────────────────────

/**
 * Calcule les heures de recrutement à partir des check-ins/check-outs.
 */
export function calculateRecruitmentHours(checkins: Array<{
  checkInAt: Date | string
  checkOutAt: Date | string | null
}>): number {
  let totalMinutes = 0
  for (const checkin of checkins) {
    if (!checkin.checkOutAt) continue
    const start = new Date(checkin.checkInAt).getTime()
    const end = new Date(checkin.checkOutAt).getTime()
    if (end > start) {
      totalMinutes += (end - start) / (1000 * 60)
    }
  }
  return Math.round((totalMinutes / 60) * 100) / 100 // Arrondi 2 décimales
}

/**
 * Calcule l'âge à partir de la date de naissance et d'une date de référence.
 */
export function calculateAge(birthDate: Date | string, referenceDate?: Date | string): number {
  const birth = new Date(birthDate)
  const ref = referenceDate ? new Date(referenceDate) : new Date()
  let age = ref.getFullYear() - birth.getFullYear()
  const monthDiff = ref.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && ref.getDate() < birth.getDate())) {
    age--
  }
  return age
}

/**
 * Calcule la médiane d'un tableau de nombres.
 */
export function median(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

/**
 * Calcule le taux de pré-attrition.
 * Pré-attrition = 1 - (1ers prélèvements réussis / signatures totales)
 */
export function calculatePreAttrition(
  totalSignatures: number,
  firstDebitsSuccessful: number
): number | null {
  if (totalSignatures === 0) return null
  return 1 - (firstDebitsSuccessful / totalSignatures)
}

/**
 * Calcule les KPIs démographiques (âge).
 */
export function calculateAgeDemographics(ages: number[]): {
  averageAge: number | null
  medianAge: number | null
  ageUnder25Percent: number | null
  age30to75Percent: number | null
} {
  if (ages.length === 0) {
    return { averageAge: null, medianAge: null, ageUnder25Percent: null, age30to75Percent: null }
  }

  const averageAge = Math.round(ages.reduce((sum, a) => sum + a, 0) / ages.length)
  const medianAge = median(ages)
  const under25 = ages.filter(a => a >= 18 && a <= 25).length
  const between30and75 = ages.filter(a => a >= 30 && a <= 75).length

  return {
    averageAge,
    medianAge,
    ageUnder25Percent: Math.round((under25 / ages.length) * 100) / 100,
    age30to75Percent: Math.round((between30and75 / ages.length) * 100) / 100,
  }
}

/**
 * Génère un rapport par mission avec tous les KPIs requis.
 */
export function generateMissionReport(params: {
  mission: {
    id: string
    date: string
    location: string
    missionType: string
    region: string | null
    campaign: { name: string }
    team: { name: string }
  }
  adhesions: Array<{
    monthlyAmount: number
    donorAge: number | null
    status: string
    oneMonthOk: boolean | null
    threeMonthOk: boolean | null
    sixMonthOk: boolean | null
    twelveMonthOk: boolean | null
  }>
  checkins: Array<{
    checkInAt: Date | string
    checkOutAt: Date | string | null
    userId: string
  }>
  onboardingResults: {
    totalSignatures: number
    firstDebitsSuccessful: number
  }
}): MissionReportKPIs {
  const { mission, adhesions, checkins, onboardingResults } = params

  // Volume
  const totalSignatures = onboardingResults.totalSignatures || adhesions.length
  const validated = adhesions.filter(a => a.status === "VALIDATED").length
  const rejected = adhesions.filter(a => a.status === "REJECTED").length
  const cancelled = adhesions.filter(a => a.status === "CANCELLED").length

  // Productivité
  const totalHours = calculateRecruitmentHours(checkins)
  const recruiters = new Set(checkins.map(c => c.userId))

  // Financier
  const amounts = adhesions.map(a => a.monthlyAmount)
  const avgDonation = amounts.length > 0
    ? Math.round((amounts.reduce((s, a) => s + a, 0) / amounts.length) * 100) / 100
    : 0
  const medDonation = median(amounts) ?? 0

  // Démographie
  const ages = adhesions.map(a => a.donorAge).filter((a): a is number => a !== null)
  const demographics = calculateAgeDemographics(ages)

  // Qualité
  const preAttrition = calculatePreAttrition(
    onboardingResults.totalSignatures,
    onboardingResults.firstDebitsSuccessful
  )

  // Attrition par milestone
  const withM1 = adhesions.filter(a => a.oneMonthOk !== null)
  const attrM1 = withM1.length > 0
    ? withM1.filter(a => a.oneMonthOk === false).length / withM1.length
    : null

  const withM3 = adhesions.filter(a => a.threeMonthOk !== null)
  const attrM3 = withM3.length > 0
    ? withM3.filter(a => a.threeMonthOk === false).length / withM3.length
    : null

  const withM6 = adhesions.filter(a => a.sixMonthOk !== null)
  const attrM6 = withM6.length > 0
    ? withM6.filter(a => a.sixMonthOk === false).length / withM6.length
    : null

  const withM12 = adhesions.filter(a => a.twelveMonthOk !== null)
  const attrM12 = withM12.length > 0
    ? withM12.filter(a => a.twelveMonthOk === false).length / withM12.length
    : null

  return {
    missionId: mission.id,
    missionDate: mission.date,
    location: mission.location,
    missionType: mission.missionType,
    region: mission.region,
    campaignName: mission.campaign.name,
    teamName: mission.team.name,

    totalSignatures,
    validatedAdhesions: validated,
    rejectedAdhesions: rejected,
    cancelledAdhesions: cancelled,

    totalRecruitmentHours: totalHours,
    adhesionsPerHour: totalHours > 0 ? Math.round((totalSignatures / totalHours) * 100) / 100 : 0,
    recruitersCount: recruiters.size,

    averageDonation: avgDonation,
    medianDonation: medDonation,

    ...demographics,

    preAttritionRate: preAttrition !== null ? Math.round(preAttrition * 10000) / 10000 : null,
    attritionM1: attrM1 !== null ? Math.round(attrM1 * 10000) / 10000 : null,
    attritionM3: attrM3 !== null ? Math.round(attrM3 * 10000) / 10000 : null,
    attritionM6: attrM6 !== null ? Math.round(attrM6 * 10000) / 10000 : null,
    attritionM12: attrM12 !== null ? Math.round(attrM12 * 10000) / 10000 : null,
  }
}

/**
 * Seuils Greenpeace — pour évaluation automatique.
 */
export const GREENPEACE_THRESHOLDS = {
  preAttrition: 0.14, // < 14%
  attritionM1: 0.18, // < 18%
  attritionM12: 0.20, // < 20%
  ageUnder25Max: 0.35, // < 35% de 18-25 ans
  minDonation: 10, // 10€ minimum
  targetAge: { min: 30, max: 75 }, // Audience prioritaire
}

/**
 * Évalue un rapport mission par rapport aux seuils Greenpeace.
 */
export function evaluateAgainstThresholds(report: MissionReportKPIs): {
  compliant: boolean
  violations: string[]
  warnings: string[]
} {
  const violations: string[] = []
  const warnings: string[] = []

  if (report.preAttritionRate !== null && report.preAttritionRate > GREENPEACE_THRESHOLDS.preAttrition) {
    violations.push(`Pré-attrition ${(report.preAttritionRate * 100).toFixed(1)}% > seuil ${GREENPEACE_THRESHOLDS.preAttrition * 100}%`)
  }

  if (report.attritionM1 !== null && report.attritionM1 > GREENPEACE_THRESHOLDS.attritionM1) {
    violations.push(`Attrition M+1 ${(report.attritionM1 * 100).toFixed(1)}% > seuil ${GREENPEACE_THRESHOLDS.attritionM1 * 100}%`)
  }

  if (report.attritionM12 !== null && report.attritionM12 > GREENPEACE_THRESHOLDS.attritionM12) {
    violations.push(`Attrition M+12 ${(report.attritionM12 * 100).toFixed(1)}% > seuil ${GREENPEACE_THRESHOLDS.attritionM12 * 100}%`)
  }

  if (report.ageUnder25Percent !== null && report.ageUnder25Percent > GREENPEACE_THRESHOLDS.ageUnder25Max) {
    warnings.push(`% 18-25 ans : ${(report.ageUnder25Percent * 100).toFixed(1)}% > cible ${GREENPEACE_THRESHOLDS.ageUnder25Max * 100}%`)
  }

  if (report.averageDonation < GREENPEACE_THRESHOLDS.minDonation) {
    violations.push(`Don moyen ${report.averageDonation}€ < minimum ${GREENPEACE_THRESHOLDS.minDonation}€`)
  }

  return {
    compliant: violations.length === 0,
    violations,
    warnings,
  }
}
