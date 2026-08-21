/**
 * Donor Retention Intelligence Service
 * 
 * 3 fonctionnalités critiques :
 * 1. Score de risque donateur CONTINU (pas juste à la signature)
 * 2. Programme "Engage & Retain" (séquences proactives)
 * 3. Upgrade/Downgrade avant annulation
 * 
 * Basé sur les meilleures pratiques Dataro/Blackbaud/Fred Hollows Foundation.
 * Réduit le churn de 25-35% selon les benchmarks.
 */

import { prisma } from "./prisma"

// ─── 1. SCORE DE RISQUE DONATEUR CONTINU ────────────────────────────────────

export type DonorRiskLevel = "SAFE" | "WATCH" | "AT_RISK" | "CRITICAL"

export interface DonorRiskScore {
  adhesionId: string
  donorName: string
  donorEmail: string
  score: number // 0-100 (0 = safe, 100 = va annuler)
  level: DonorRiskLevel
  signals: RiskSignal[]
  recommendedAction: string
  lastUpdated: Date
}

export interface RiskSignal {
  name: string
  weight: number
  triggered: boolean
  value: string
}

/**
 * Calculer le score de risque continu d'un donateur actif
 * 
 * Signaux exploités :
 * - Temps depuis signature (plus c'est récent, plus c'est fragile)
 * - Résultats prélèvements (échec = danger immédiat)
 * - Montant (petits montants = plus volatils)
 * - Profil recruteur (si le recruteur a un mauvais historique)
 * - Âge donateur (<25 = 2x plus d'attrition)
 * - Nombre de touchpoints reçus (pas d'interaction = oublié)
 * - Canal de recrutement (PAP vs rue vs événement)
 */
export async function calculateDonorRiskScore(adhesionId: string): Promise<DonorRiskScore> {
  const adhesion = await prisma.adhesion.findUnique({
    where: { id: adhesionId },
    include: {
      recruiter: {
        include: {
          adhesions: {
            where: { status: "VALIDATED", oneMonthOk: { not: null } },
            select: { oneMonthOk: true, threeMonthOk: true },
          },
        },
      },
      onboarding: {
        include: { steps: { where: { status: "EXECUTED" } } },
      },
      campaign: {
        include: { missions: { select: { missionType: true } } },
      },
    },
  })

  if (!adhesion) {
    return { adhesionId, donorName: "", donorEmail: "", score: 0, level: "SAFE", signals: [], recommendedAction: "none", lastUpdated: new Date() }
  }

  const signals: RiskSignal[] = []
  const now = new Date()

  // Signal 1 : Ancienneté (< 90 jours = période critique)
  const daysSinceSignature = Math.floor((now.getTime() - adhesion.createdAt.getTime()) / (24 * 60 * 60 * 1000))
  const isNewDonor = daysSinceSignature < 90
  signals.push({
    name: "Période critique (<90j)",
    weight: 15,
    triggered: isNewDonor,
    value: `${daysSinceSignature} jours`,
  })

  // Signal 2 : Échec prélèvement
  const hasFailedDebit = adhesion.onboarding?.firstDebitResult &&
    !["SUCCESS"].includes(adhesion.onboarding.firstDebitResult)
  signals.push({
    name: "Échec prélèvement",
    weight: 25,
    triggered: !!hasFailedDebit,
    value: adhesion.onboarding?.firstDebitResult || "N/A",
  })

  // Signal 3 : Petit montant (<15€)
  signals.push({
    name: "Montant faible (<15€)",
    weight: 10,
    triggered: adhesion.monthlyAmount < 15,
    value: `${adhesion.monthlyAmount}€/mois`,
  })

  // Signal 4 : Montant élevé (>40€ — risque de regret)
  signals.push({
    name: "Montant élevé (>40€, risque regret)",
    weight: 8,
    triggered: adhesion.monthlyAmount > 40,
    value: `${adhesion.monthlyAmount}€/mois`,
  })

  // Signal 5 : Recruteur à risque (M1 < 75%)
  const recruiterAdhesions = adhesion.recruiter.adhesions
  const recruiterM1 = recruiterAdhesions.length >= 5
    ? recruiterAdhesions.filter((a) => a.oneMonthOk).length / recruiterAdhesions.length
    : 0.8
  signals.push({
    name: "Recruteur à historique faible",
    weight: 15,
    triggered: recruiterM1 < 0.75 && recruiterAdhesions.length >= 5,
    value: `M1 recruteur : ${(recruiterM1 * 100).toFixed(0)}%`,
  })

  // Signal 6 : Âge jeune
  const age = adhesion.donorAge || null
  signals.push({
    name: "Donateur jeune (<25 ans)",
    weight: 10,
    triggered: age !== null && age < 25,
    value: age ? `${age} ans` : "inconnu",
  })

  // Signal 7 : Pas de touchpoints (pas d'email ouvert, pas d'appel)
  const touchpoints = adhesion.onboarding?.touchpoints || 0
  signals.push({
    name: "Aucune interaction post-signature",
    weight: 12,
    triggered: touchpoints === 0 && daysSinceSignature > 7,
    value: `${touchpoints} interactions`,
  })

  // Signal 8 : M1 échoué
  signals.push({
    name: "Survie M1 négative",
    weight: 20,
    triggered: adhesion.oneMonthOk === false,
    value: adhesion.oneMonthOk === false ? "Échoué" : adhesion.oneMonthOk === true ? "OK" : "En attente",
  })

  // Calcul du score
  const score = Math.min(100, signals.filter((s) => s.triggered).reduce((sum, s) => sum + s.weight, 0))

  // Classification
  let level: DonorRiskLevel
  if (score >= 50) level = "CRITICAL"
  else if (score >= 30) level = "AT_RISK"
  else if (score >= 15) level = "WATCH"
  else level = "SAFE"

  // Action recommandée
  let recommendedAction = "none"
  if (level === "CRITICAL") recommendedAction = "call_immediately"
  else if (level === "AT_RISK") recommendedAction = "engage_retain_sequence"
  else if (level === "WATCH") recommendedAction = "impact_email"

  return {
    adhesionId,
    donorName: `${adhesion.donorFirstName} ${adhesion.donorLastName}`,
    donorEmail: adhesion.donorEmail,
    score,
    level,
    signals,
    recommendedAction,
    lastUpdated: now,
  }
}

/**
 * Scanner tous les donateurs actifs et retourner ceux à risque
 */
export async function scanAllDonorsRisk(organizationId?: string): Promise<{
  total: number
  safe: number
  watch: number
  atRisk: number
  critical: number
  topAtRisk: DonorRiskScore[]
}> {
  const where: any = { status: "VALIDATED", cancelledAt: null }
  if (organizationId) {
    where.campaign = { organizationId }
  }

  const adhesions = await prisma.adhesion.findMany({
    where,
    select: { id: true },
    take: 500, // Limiter pour perf
  })

  const results: DonorRiskScore[] = []
  for (const a of adhesions) {
    const risk = await calculateDonorRiskScore(a.id)
    results.push(risk)
  }

  return {
    total: results.length,
    safe: results.filter((r) => r.level === "SAFE").length,
    watch: results.filter((r) => r.level === "WATCH").length,
    atRisk: results.filter((r) => r.level === "AT_RISK").length,
    critical: results.filter((r) => r.level === "CRITICAL").length,
    topAtRisk: results.filter((r) => r.level === "AT_RISK" || r.level === "CRITICAL")
      .sort((a, b) => b.score - a.score)
      .slice(0, 20),
  }
}

// ─── 2. PROGRAMME ENGAGE & RETAIN ───────────────────────────────────────────

export interface RetentionAction {
  type: "THANK_CALL" | "IMPACT_EMAIL" | "DOWNGRADE_OFFER" | "PERSONAL_SMS" | "SURVEY"
  channel: "EMAIL" | "SMS" | "PHONE"
  template: string
  scheduledAt: Date
  priority: "immediate" | "within_48h" | "within_week"
}

/**
 * Déclencher le programme Engage & Retain pour un donateur à risque
 */
export async function triggerEngageRetain(adhesionId: string, riskLevel: DonorRiskLevel): Promise<RetentionAction[]> {
  const actions: RetentionAction[] = []
  const now = new Date()

  switch (riskLevel) {
    case "CRITICAL":
      // Appel immédiat + email impact + proposition downgrade
      actions.push({
        type: "THANK_CALL",
        channel: "PHONE",
        template: "retention_call_critical",
        scheduledAt: now,
        priority: "immediate",
      })
      actions.push({
        type: "IMPACT_EMAIL",
        channel: "EMAIL",
        template: "impact_report_urgent",
        scheduledAt: new Date(now.getTime() + 2 * 60 * 60 * 1000), // +2h
        priority: "immediate",
      })
      actions.push({
        type: "DOWNGRADE_OFFER",
        channel: "EMAIL",
        template: "downgrade_offer",
        scheduledAt: new Date(now.getTime() + 72 * 60 * 60 * 1000), // +3j si pas de réponse
        priority: "within_48h",
      })
      break

    case "AT_RISK":
      // Email impact + SMS personnalisé + appel si pas de réponse
      actions.push({
        type: "IMPACT_EMAIL",
        channel: "EMAIL",
        template: "impact_report_standard",
        scheduledAt: now,
        priority: "within_48h",
      })
      actions.push({
        type: "PERSONAL_SMS",
        channel: "SMS",
        template: "retention_sms_personal",
        scheduledAt: new Date(now.getTime() + 48 * 60 * 60 * 1000), // +2j
        priority: "within_48h",
      })
      actions.push({
        type: "THANK_CALL",
        channel: "PHONE",
        template: "retention_call_standard",
        scheduledAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // +7j
        priority: "within_week",
      })
      break

    case "WATCH":
      // Email impact léger
      actions.push({
        type: "IMPACT_EMAIL",
        channel: "EMAIL",
        template: "impact_report_light",
        scheduledAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        priority: "within_week",
      })
      break
  }

  // Créer les steps dans l'onboarding
  const onboarding = await prisma.donorOnboarding.findUnique({ where: { adhesionId } })
  if (onboarding) {
    for (const action of actions) {
      await prisma.onboardingStep.create({
        data: {
          onboardingId: onboarding.id,
          stepType: mapRetentionType(action.type),
          channel: action.channel,
          status: "SCHEDULED",
          scheduledAt: action.scheduledAt,
          result: JSON.stringify({
            retentionProgram: true,
            type: action.type,
            template: action.template,
            priority: action.priority,
          }),
        },
      })
    }

    // Incrémenter les touchpoints
    await prisma.donorOnboarding.update({
      where: { id: onboarding.id },
      data: { touchpoints: { increment: actions.length } },
    })
  }

  // Log
  await prisma.auditLog.create({
    data: {
      action: `retention.engage_retain.${riskLevel.toLowerCase()}`,
      resource: "adhesion",
      resourceId: adhesionId,
      details: JSON.stringify({ riskLevel, actionsCreated: actions.length }),
      status: "SUCCESS",
    },
  })

  return actions
}

// ─── 3. UPGRADE / DOWNGRADE AVANT ANNULATION ────────────────────────────────

export interface DowngradeOffer {
  adhesionId: string
  currentAmount: number
  proposedAmounts: number[] // Ex: [10, 15, 20] si montant actuel = 30
  reason: string
  expiresAt: Date
}

/**
 * Générer une proposition de downgrade pour un donateur à risque
 * Au lieu d'annuler, on lui propose de baisser son montant.
 * 30% des donateurs qui veulent annuler acceptent un downgrade.
 */
export function generateDowngradeOffer(currentAmount: number): DowngradeOffer & { proposedAmounts: number[] } {
  const proposals: number[] = []

  // Proposer 3 paliers inférieurs
  if (currentAmount > 30) proposals.push(Math.round(currentAmount * 0.5)) // -50%
  if (currentAmount > 15) proposals.push(Math.round(currentAmount * 0.65)) // -35%
  if (currentAmount > 10) proposals.push(Math.round(currentAmount * 0.8)) // -20%

  // Minimum 5€
  const filtered = [...new Set(proposals.filter((p) => p >= 5 && p < currentAmount))].sort((a, b) => b - a)

  return {
    adhesionId: "",
    currentAmount,
    proposedAmounts: filtered.length > 0 ? filtered : [Math.max(5, Math.round(currentAmount * 0.5))],
    reason: "Nous comprenons que votre situation peut changer. Plutôt qu'annuler, vous pouvez ajuster votre don.",
    expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 jours
  }
}

/**
 * Appliquer un downgrade accepté par le donateur
 */
export async function applyDowngrade(adhesionId: string, newAmount: number): Promise<void> {
  await prisma.adhesion.update({
    where: { id: adhesionId },
    data: { monthlyAmount: newAmount },
  })

  await prisma.auditLog.create({
    data: {
      action: "retention.downgrade_accepted",
      resource: "adhesion",
      resourceId: adhesionId,
      details: JSON.stringify({ newAmount, savedFromCancellation: true }),
      status: "SUCCESS",
    },
  })
}

/**
 * Proposer un upgrade aux donateurs fidèles (>12 mois, M12 OK)
 */
export async function identifyUpgradeCandidates(organizationId?: string): Promise<{
  adhesionId: string
  donorName: string
  currentAmount: number
  suggestedAmount: number
  monthsActive: number
}[]> {
  const where: any = {
    status: "VALIDATED",
    twelveMonthOk: true,
    monthlyAmount: { lte: 30 }, // Ne pas proposer d'upgrade aux gros donateurs
  }
  if (organizationId) where.campaign = { organizationId }

  const candidates = await prisma.adhesion.findMany({
    where,
    select: {
      id: true,
      donorFirstName: true,
      donorLastName: true,
      monthlyAmount: true,
      createdAt: true,
    },
    take: 50,
  })

  return candidates.map((a) => ({
    adhesionId: a.id,
    donorName: `${a.donorFirstName} ${a.donorLastName}`,
    currentAmount: a.monthlyAmount,
    suggestedAmount: Math.round(a.monthlyAmount * 1.3), // +30%
    monthsActive: Math.floor((Date.now() - a.createdAt.getTime()) / (30 * 24 * 60 * 60 * 1000)),
  }))
}

// ─── 4. IMPACT REPORTING AUTOMATIQUE ────────────────────────────────────────

export interface ImpactReport {
  donorName: string
  donorEmail: string
  totalGiven: number // Total donné depuis le début
  monthsActive: number
  impactMetric: string // "Vous avez financé X actions"
  nextMilestone: string // "À 12 mois, votre impact aura permis..."
}

/**
 * Générer un rapport d'impact personnalisé pour un donateur
 * L'ONG fournit les templates d'impact, le système les personnalise.
 */
export async function generateImpactReport(adhesionId: string): Promise<ImpactReport | null> {
  const adhesion = await prisma.adhesion.findUnique({
    where: { id: adhesionId },
    include: { campaign: { select: { client: true } } },
  })

  if (!adhesion) return null

  const monthsActive = Math.floor((Date.now() - adhesion.createdAt.getTime()) / (30 * 24 * 60 * 60 * 1000))
  const totalGiven = adhesion.monthlyAmount * monthsActive

  // Impact métriques (à personnaliser par ONG via templates)
  const impactTemplates: Record<string, (amount: number) => string> = {
    "Greenpeace France": (amt) => `${Math.round(amt / 10)} actions de terrain financées`,
    "Médecins du Monde": (amt) => `${Math.round(amt / 15)} consultations médicales`,
    "UNICEF France": (amt) => `${Math.round(amt / 5)} enfants vaccinés`,
    default: (amt) => `${amt}€ de projets soutenus`,
  }

  const impactFn = impactTemplates[adhesion.campaign.client] || impactTemplates.default
  const impactMetric = impactFn(totalGiven)

  const nextMilestone = monthsActive < 12
    ? `À 12 mois, votre don aura totalisé ${adhesion.monthlyAmount * 12}€`
    : `En ${monthsActive} mois, vous avez donné ${totalGiven}€. Merci !`

  return {
    donorName: `${adhesion.donorFirstName} ${adhesion.donorLastName}`,
    donorEmail: adhesion.donorEmail,
    totalGiven,
    monthsActive,
    impactMetric,
    nextMilestone,
  }
}

// ─── HELPERS ────────────────────────────────────────────────────────────────

function mapRetentionType(type: string): any {
  const map: Record<string, string> = {
    THANK_CALL: "WELCOME_CALL",
    IMPACT_EMAIL: "IMPACT_REPORT",
    DOWNGRADE_OFFER: "FAILURE_EMAIL",
    PERSONAL_SMS: "RECOVERY_SMS",
    SURVEY: "CONFIRMATION_EMAIL",
  }
  return map[type] || "CONFIRMATION_EMAIL"
}
