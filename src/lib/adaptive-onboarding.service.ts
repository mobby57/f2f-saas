/**
 * Adaptive Onboarding — Parcours donateur adaptatif selon le risque
 * 
 * Référence : Livre Blanc §6.2 — 3 chemins LOW/MEDIUM/HIGH
 * 
 * Le risque initial est calculé à la création de l'adhésion.
 * Il détermine l'intensité du parcours d'onboarding :
 * 
 * LOW    → Standard (3 touchpoints)
 * MEDIUM → Renforcé (5 touchpoints)
 * HIGH   → Intensif (8 touchpoints)
 * 
 * Facteurs de risque :
 * - Montant < 10€
 * - Pas de téléphone
 * - Âge < 25 ans
 * - IBAN non français
 * - Signature tardive (après 18h)
 * - Recruiter avec taux historique faible
 * - Pas d'email valide (format douteux)
 */

import { prisma } from "./prisma"

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH"

export interface RiskAssessment {
  level: RiskLevel
  score: number // 0-100 (0 = aucun risque, 100 = risque max)
  factors: RiskFactor[]
}

export interface RiskFactor {
  name: string
  weight: number
  triggered: boolean
  description: string
}

export interface AdaptiveSequence {
  riskLevel: RiskLevel
  steps: AdaptiveStep[]
  totalTouchpoints: number
  estimatedDuration: number // jours
}

export interface AdaptiveStep {
  type: string
  channel: "EMAIL" | "SMS" | "PHONE" | "POSTAL"
  delayDays: number
  delayHours?: number
  priority: "required" | "optional"
  condition?: string // Condition pour exécuter (ex: "previousStepFailed")
  template: string
}

// ─── CALCUL DU RISQUE INITIAL ───────────────────────────────────────────────

/**
 * Calculer le risque initial d'une adhésion au moment de sa création
 */
export async function assessRisk(adhesionId: string): Promise<RiskAssessment> {
  const adhesion = await prisma.adhesion.findUnique({
    where: { id: adhesionId },
    include: {
      recruiter: {
        include: {
          adhesions: {
            where: { status: "VALIDATED", oneMonthOk: { not: null } },
            select: { oneMonthOk: true },
          },
        },
      },
    },
  })

  if (!adhesion) {
    return { level: "MEDIUM", score: 50, factors: [] }
  }

  const factors: RiskFactor[] = []

  // 1. Montant faible (< 10€/mois)
  factors.push({
    name: "Montant faible",
    weight: 15,
    triggered: adhesion.monthlyAmount < 10,
    description: `Montant mensuel : ${adhesion.monthlyAmount}€ (< 10€ = risque accru d'annulation)`,
  })

  // 2. Pas de téléphone
  factors.push({
    name: "Téléphone manquant",
    weight: 12,
    triggered: !adhesion.donorPhone || adhesion.donorPhone.length < 8,
    description: "Pas de téléphone = impossible de faire l'appel de bienvenue",
  })

  // 3. Âge jeune (< 25 ans)
  const age = adhesion.donorAge || (adhesion.donorBirthDate
    ? Math.floor((Date.now() - adhesion.donorBirthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : null)
  factors.push({
    name: "Âge < 25 ans",
    weight: 10,
    triggered: age !== null && age < 25,
    description: `Âge : ${age ?? "inconnu"} (les <25 ans ont 2x plus de risque d'annulation)`,
  })

  // 4. IBAN non français
  const ibanCountry = adhesion.iban?.substring(0, 2).toUpperCase() || ""
  factors.push({
    name: "IBAN non français",
    weight: 8,
    triggered: ibanCountry !== "" && ibanCountry !== "FR",
    description: `IBAN pays : ${ibanCountry || "inconnu"} (les IBAN étrangers ont plus d'échecs techniques)`,
  })

  // 5. Signature tardive (après 18h)
  const signatureHour = adhesion.createdAt.getHours()
  factors.push({
    name: "Signature tardive",
    weight: 8,
    triggered: signatureHour >= 18,
    description: `Signé à ${signatureHour}h (après 18h = possible pression/fatigue du donateur)`,
  })

  // 6. Recruteur avec historique faible
  const recruiterAdhesions = adhesion.recruiter.adhesions || []
  const recruiterM1Rate = recruiterAdhesions.length >= 5
    ? recruiterAdhesions.filter((a) => a.oneMonthOk === true).length / recruiterAdhesions.length
    : 0.8 // Pas assez de données = score neutre

  factors.push({
    name: "Recruteur historique faible",
    weight: 20,
    triggered: recruiterM1Rate < 0.75 && recruiterAdhesions.length >= 5,
    description: `Taux M1 recruteur : ${(recruiterM1Rate * 100).toFixed(0)}% (< 75% = profil à risque)`,
  })

  // 7. Email douteux (free providers, format court)
  const emailDomain = adhesion.donorEmail.split("@")[1] || ""
  const disposableProviders = ["yopmail", "tempmail", "guerrilla", "throwaway", "mailinator"]
  const isDisposable = disposableProviders.some((p) => emailDomain.includes(p))

  factors.push({
    name: "Email douteux",
    weight: 15,
    triggered: isDisposable || adhesion.donorEmail.length < 8,
    description: `Email : ${adhesion.donorEmail} (domaine suspect ou trop court)`,
  })

  // 8. Montant trop élevé (> 50€/mois) — risque de regret
  factors.push({
    name: "Montant élevé (regret possible)",
    weight: 7,
    triggered: adhesion.monthlyAmount > 50,
    description: `${adhesion.monthlyAmount}€/mois (montants élevés ont plus de risque de rétractation)`,
  })

  // Calcul du score
  const score = factors
    .filter((f) => f.triggered)
    .reduce((sum, f) => sum + f.weight, 0)

  // Classification
  let level: RiskLevel
  if (score >= 40) {
    level = "HIGH"
  } else if (score >= 20) {
    level = "MEDIUM"
  } else {
    level = "LOW"
  }

  return { level, score: Math.min(score, 100), factors }
}

// ─── SÉQUENCES ADAPTATIVES ──────────────────────────────────────────────────

/**
 * Retourne la séquence d'onboarding adaptée au niveau de risque
 */
export function getAdaptiveSequence(riskLevel: RiskLevel): AdaptiveSequence {
  switch (riskLevel) {
    case "LOW":
      return SEQUENCE_LOW
    case "MEDIUM":
      return SEQUENCE_MEDIUM
    case "HIGH":
      return SEQUENCE_HIGH
  }
}

const SEQUENCE_LOW: AdaptiveSequence = {
  riskLevel: "LOW",
  totalTouchpoints: 3,
  estimatedDuration: 35,
  steps: [
    {
      type: "CONFIRMATION_EMAIL",
      channel: "EMAIL",
      delayDays: 0,
      delayHours: 1,
      priority: "required",
      template: "confirmation_standard",
    },
    {
      type: "PRE_DEBIT_REMINDER",
      channel: "EMAIL",
      delayDays: 27,
      priority: "required",
      template: "pre_debit_reminder",
    },
    {
      type: "POST_DEBIT_THANKS",
      channel: "EMAIL",
      delayDays: 32,
      priority: "required",
      condition: "debitSuccess",
      template: "post_debit_thanks",
    },
  ],
}

const SEQUENCE_MEDIUM: AdaptiveSequence = {
  riskLevel: "MEDIUM",
  totalTouchpoints: 5,
  estimatedDuration: 35,
  steps: [
    {
      type: "CONFIRMATION_EMAIL",
      channel: "EMAIL",
      delayDays: 0,
      delayHours: 1,
      priority: "required",
      template: "confirmation_standard",
    },
    {
      type: "WELCOME_CALL",
      channel: "PHONE",
      delayDays: 2,
      priority: "required",
      template: "welcome_call_script",
    },
    {
      type: "ENGAGEMENT_SMS",
      channel: "SMS",
      delayDays: 7,
      priority: "optional",
      template: "engagement_sms",
    },
    {
      type: "PRE_DEBIT_REMINDER",
      channel: "EMAIL",
      delayDays: 25,
      priority: "required",
      template: "pre_debit_reminder_reinforced",
    },
    {
      type: "POST_DEBIT_THANKS",
      channel: "EMAIL",
      delayDays: 32,
      priority: "required",
      condition: "debitSuccess",
      template: "post_debit_thanks",
    },
  ],
}

const SEQUENCE_HIGH: AdaptiveSequence = {
  riskLevel: "HIGH",
  totalTouchpoints: 8,
  estimatedDuration: 45,
  steps: [
    {
      type: "CONFIRMATION_EMAIL",
      channel: "EMAIL",
      delayDays: 0,
      delayHours: 0, // Immédiat
      priority: "required",
      template: "confirmation_priority",
    },
    {
      type: "WELCOME_CALL_URGENT",
      channel: "PHONE",
      delayDays: 1,
      priority: "required",
      template: "welcome_call_urgent",
    },
    {
      type: "WELCOME_KIT",
      channel: "POSTAL",
      delayDays: 3,
      priority: "required",
      template: "welcome_kit_postal",
    },
    {
      type: "FOLLOWUP_CALL",
      channel: "PHONE",
      delayDays: 7,
      priority: "required",
      template: "followup_call_script",
    },
    {
      type: "ENGAGEMENT_SMS",
      channel: "SMS",
      delayDays: 14,
      priority: "required",
      template: "engagement_sms_intensive",
    },
    {
      type: "PRE_DEBIT_SMS",
      channel: "SMS",
      delayDays: 28,
      priority: "required",
      template: "pre_debit_sms",
    },
    {
      type: "PRE_DEBIT_REMINDER",
      channel: "EMAIL",
      delayDays: 25,
      priority: "required",
      template: "pre_debit_reminder_intensive",
    },
    {
      type: "POST_DEBIT_CALL",
      channel: "PHONE",
      delayDays: 32,
      priority: "required",
      condition: "debitFailed",
      template: "recovery_call",
    },
  ],
}

// ─── INTÉGRATION AVEC L'ONBOARDING EXISTANT ─────────────────────────────────

/**
 * Initialiser le parcours adaptatif pour une adhésion
 * Appelé après la création de l'adhésion.
 */
export async function initAdaptiveOnboarding(adhesionId: string): Promise<{
  riskAssessment: RiskAssessment
  sequence: AdaptiveSequence
  stepsCreated: number
}> {
  // 1. Évaluer le risque
  const riskAssessment = await assessRisk(adhesionId)

  // 2. Sélectionner la séquence
  const sequence = getAdaptiveSequence(riskAssessment.level)

  // 3. Créer les étapes d'onboarding
  const adhesion = await prisma.adhesion.findUnique({ where: { id: adhesionId } })
  if (!adhesion) throw new Error("Adhesion not found")

  // Vérifier si un onboarding existe déjà
  const existing = await prisma.donorOnboarding.findUnique({
    where: { adhesionId },
  })

  const onboardingId = existing?.id || (await prisma.donorOnboarding.create({
    data: {
      adhesionId,
      status: "SIGNED",
    },
  })).id

  // Créer les steps programmés
  const baseDate = adhesion.createdAt
  let stepsCreated = 0

  for (const step of sequence.steps) {
    const scheduledAt = new Date(
      baseDate.getTime() +
      step.delayDays * 24 * 60 * 60 * 1000 +
      (step.delayHours || 0) * 60 * 60 * 1000
    )

    // Mapper le type vers StepType enum
    const stepType = mapStepType(step.type)
    const channel = step.channel

    await prisma.onboardingStep.create({
      data: {
        onboardingId,
        stepType,
        channel,
        status: "SCHEDULED",
        scheduledAt,
        result: JSON.stringify({
          adaptiveRisk: riskAssessment.level,
          template: step.template,
          priority: step.priority,
          condition: step.condition,
        }),
      },
    })
    stepsCreated++
  }

  // Logger le choix de parcours
  await prisma.auditLog.create({
    data: {
      action: "adaptive_onboarding.initiated",
      resource: "adhesion",
      resourceId: adhesionId,
      details: JSON.stringify({
        riskLevel: riskAssessment.level,
        riskScore: riskAssessment.score,
        factors: riskAssessment.factors.filter((f) => f.triggered).map((f) => f.name),
        sequenceSteps: sequence.totalTouchpoints,
      }),
      status: "SUCCESS",
    },
  })

  return { riskAssessment, sequence, stepsCreated }
}

/**
 * Mapper les types de step adaptatif vers les enums Prisma existantes
 */
function mapStepType(type: string): any {
  const mapping: Record<string, string> = {
    CONFIRMATION_EMAIL: "CONFIRMATION_EMAIL",
    WELCOME_CALL: "WELCOME_CALL",
    WELCOME_CALL_URGENT: "WELCOME_CALL",
    FOLLOWUP_CALL: "FAILURE_CALL",
    WELCOME_KIT: "WELCOME_KIT",
    ENGAGEMENT_SMS: "RECOVERY_SMS",
    PRE_DEBIT_REMINDER: "PRE_DEBIT_REMINDER_EMAIL",
    PRE_DEBIT_SMS: "PRE_DEBIT_REMINDER_SMS",
    POST_DEBIT_THANKS: "POST_DEBIT_THANKS",
    POST_DEBIT_CALL: "FAILURE_CALL",
  }
  return mapping[type] || "CONFIRMATION_EMAIL"
}
