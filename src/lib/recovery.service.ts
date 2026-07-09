/**
 * Recovery Automation Service — Récupération des donateurs en échec de prélèvement
 * 
 * Référence : Plan d'Automation Sprint 4 §6.2
 * 
 * Quand un prélèvement échoue, déclenche automatiquement une séquence de récupération :
 * 
 * J+0  : Email "problème technique" + SMS
 * J+3  : Appel collecte info (nouveau RIB ?)
 * J+7  : Email avec lien de mise à jour coordonnées
 * J+14 : Dernier appel
 * J+21 : Email fin de tentative → marquer LOST ou RECOVERED
 * 
 * Objectif : récupérer 25-35% des donateurs en échec.
 */

import { prisma } from "./prisma"

export interface RecoveryStep {
  dayOffset: number
  type: string
  channel: "EMAIL" | "SMS" | "PHONE"
  template: string
  description: string
}

export interface RecoveryStatus {
  adhesionId: string
  onboardingId: string
  currentStep: number
  totalSteps: number
  startedAt: Date
  status: "IN_PROGRESS" | "RECOVERED" | "LOST"
  nextAction?: { type: string; scheduledAt: Date }
}

const RECOVERY_SEQUENCE: RecoveryStep[] = [
  {
    dayOffset: 0,
    type: "FAILURE_EMAIL",
    channel: "EMAIL",
    template: "debit_failed_soft",
    description: "Email : problème technique, pas d'inquiétude",
  },
  {
    dayOffset: 0,
    type: "FAILURE_SMS",
    channel: "SMS",
    template: "debit_failed_sms",
    description: "SMS : prélèvement échoué, on vous recontacte",
  },
  {
    dayOffset: 3,
    type: "RECOVERY_CALL",
    channel: "PHONE",
    template: "recovery_call_script",
    description: "Appel : collecter nouveau RIB ou raison annulation",
  },
  {
    dayOffset: 7,
    type: "UPDATE_LINK_EMAIL",
    channel: "EMAIL",
    template: "update_coordinates_email",
    description: "Email : lien pour mettre à jour les coordonnées bancaires",
  },
  {
    dayOffset: 14,
    type: "LAST_CALL",
    channel: "PHONE",
    template: "last_call_script",
    description: "Dernier appel : proposition alternative ou confirmation annulation",
  },
  {
    dayOffset: 21,
    type: "FINAL_EMAIL",
    channel: "EMAIL",
    template: "final_recovery_email",
    description: "Email final : remerciement ou confirmation de clôture",
  },
]

/**
 * Démarrer la séquence de récupération pour une adhésion en échec
 */
export async function startRecoverySequence(adhesionId: string): Promise<RecoveryStatus> {
  const onboarding = await prisma.donorOnboarding.findUnique({
    where: { adhesionId },
  })

  if (!onboarding) {
    throw new Error(`No onboarding found for adhesion ${adhesionId}`)
  }

  const now = new Date()

  // Créer les étapes de récupération
  for (const step of RECOVERY_SEQUENCE) {
    const scheduledAt = new Date(now.getTime() + step.dayOffset * 24 * 60 * 60 * 1000)

    await prisma.onboardingStep.create({
      data: {
        onboardingId: onboarding.id,
        stepType: mapRecoveryStepType(step.type),
        channel: step.channel,
        status: step.dayOffset === 0 ? "SCHEDULED" : "PENDING",
        scheduledAt,
        result: JSON.stringify({
          recoverySequence: true,
          template: step.template,
          description: step.description,
          dayOffset: step.dayOffset,
        }),
      },
    })
  }

  // Mettre à jour le statut onboarding
  await prisma.donorOnboarding.update({
    where: { id: onboarding.id },
    data: {
      status: "FIRST_DEBIT_FAILED",
      touchpoints: { increment: 1 },
    },
  })

  // Log
  await prisma.auditLog.create({
    data: {
      action: "recovery.started",
      resource: "adhesion",
      resourceId: adhesionId,
      details: JSON.stringify({
        onboardingId: onboarding.id,
        stepsCreated: RECOVERY_SEQUENCE.length,
        estimatedDuration: "21 jours",
      }),
      status: "SUCCESS",
    },
  })

  return {
    adhesionId,
    onboardingId: onboarding.id,
    currentStep: 0,
    totalSteps: RECOVERY_SEQUENCE.length,
    startedAt: now,
    status: "IN_PROGRESS",
    nextAction: {
      type: RECOVERY_SEQUENCE[0].type,
      scheduledAt: now,
    },
  }
}

/**
 * Marquer une adhésion comme récupérée (nouveau RIB obtenu, donateur maintenu)
 */
export async function markRecovered(adhesionId: string): Promise<void> {
  const onboarding = await prisma.donorOnboarding.findUnique({
    where: { adhesionId },
  })

  if (onboarding) {
    await prisma.donorOnboarding.update({
      where: { id: onboarding.id },
      data: { status: "RECOVERED" },
    })

    // Annuler les steps restants
    await prisma.onboardingStep.updateMany({
      where: {
        onboardingId: onboarding.id,
        status: { in: ["PENDING", "SCHEDULED"] },
      },
      data: { status: "SKIPPED" },
    })
  }

  await prisma.auditLog.create({
    data: {
      action: "recovery.success",
      resource: "adhesion",
      resourceId: adhesionId,
      status: "SUCCESS",
    },
  })
}

/**
 * Marquer une adhésion comme perdue (fin de tentative)
 */
export async function markLost(adhesionId: string): Promise<void> {
  const onboarding = await prisma.donorOnboarding.findUnique({
    where: { adhesionId },
  })

  if (onboarding) {
    await prisma.donorOnboarding.update({
      where: { id: onboarding.id },
      data: { status: "LOST" },
    })
  }

  // Annuler l'adhésion
  await prisma.adhesion.update({
    where: { id: adhesionId },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
      cancellationReason: "Échec prélèvement — séquence de récupération épuisée",
    },
  })

  await prisma.auditLog.create({
    data: {
      action: "recovery.lost",
      resource: "adhesion",
      resourceId: adhesionId,
      status: "SUCCESS",
    },
  })
}

/**
 * Récupérer les stats de recovery pour le dashboard
 */
export async function getRecoveryStats(organizationId?: string): Promise<{
  inProgress: number
  recovered: number
  lost: number
  recoveryRate: number
}> {
  const where = organizationId
    ? { adhesion: { campaign: { organizationId } } }
    : {}

  const [inProgress, recovered, lost] = await Promise.all([
    prisma.donorOnboarding.count({ where: { ...where, status: "FIRST_DEBIT_FAILED" } }),
    prisma.donorOnboarding.count({ where: { ...where, status: "RECOVERED" } }),
    prisma.donorOnboarding.count({ where: { ...where, status: "LOST" } }),
  ])

  const total = recovered + lost
  const recoveryRate = total > 0 ? (recovered / total) * 100 : 0

  return { inProgress, recovered, lost, recoveryRate }
}

function mapRecoveryStepType(type: string): any {
  const mapping: Record<string, string> = {
    FAILURE_EMAIL: "FAILURE_EMAIL",
    FAILURE_SMS: "RECOVERY_SMS",
    RECOVERY_CALL: "FAILURE_CALL",
    UPDATE_LINK_EMAIL: "FAILURE_EMAIL",
    LAST_CALL: "FAILURE_CALL",
    FINAL_EMAIL: "FAILURE_EMAIL",
  }
  return mapping[type] || "FAILURE_EMAIL"
}
