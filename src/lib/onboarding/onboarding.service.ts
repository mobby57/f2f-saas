import { prisma } from "../prisma"
import type { OnboardingFunnel } from "./types"

/**
 * Service principal d'onboarding des donateurs.
 * Gère le cycle de vie complet : signature → 1er prélèvement.
 *
 * Inspiré du modèle Sage Intacct Fundraising :
 * - Suivi par jalons (milestones)
 * - Métriques en temps réel
 * - Segmentation automatique
 */
export class OnboardingService {
  /**
   * Initialise l'onboarding pour une adhésion nouvellement validée.
   * Crée le DonorOnboarding et programme les premières étapes.
   */
  static async initiate(adhesionId: string, firstDebitDate: Date) {
    const adhesion = await prisma.adhesion.findUniqueOrThrow({
      where: { id: adhesionId },
      include: { campaign: true },
    })

    // Créer l'onboarding
    const onboarding = await prisma.donorOnboarding.create({
      data: {
        adhesionId,
        status: "SIGNED",
        firstDebitDate,
        signedAt: new Date(),
      },
    })

    // Programmer l'email de confirmation (immédiat)
    await prisma.onboardingStep.create({
      data: {
        onboardingId: onboarding.id,
        stepType: "CONFIRMATION_EMAIL",
        channel: "EMAIL",
        status: "SCHEDULED",
        scheduledAt: new Date(), // maintenant
      },
    })

    // Programmer l'appel de bienvenue (J+1 10h)
    const welcomeCallDate = new Date()
    welcomeCallDate.setDate(welcomeCallDate.getDate() + 1)
    welcomeCallDate.setHours(10, 0, 0, 0)

    await prisma.onboardingStep.create({
      data: {
        onboardingId: onboarding.id,
        stepType: "WELCOME_CALL",
        channel: "PHONE",
        status: "SCHEDULED",
        scheduledAt: welcomeCallDate,
      },
    })

    // Programmer le kit de bienvenue (J+5)
    const kitDate = new Date()
    kitDate.setDate(kitDate.getDate() + 5)
    kitDate.setHours(9, 0, 0, 0)

    await prisma.onboardingStep.create({
      data: {
        onboardingId: onboarding.id,
        stepType: "WELCOME_KIT",
        channel: "EMAIL",
        status: "SCHEDULED",
        scheduledAt: kitDate,
      },
    })

    // Programmer le rappel pré-prélèvement (J-7 avant 1er prélèvement)
    const reminderDate = new Date(firstDebitDate)
    reminderDate.setDate(reminderDate.getDate() - 7)
    reminderDate.setHours(10, 0, 0, 0)

    await prisma.onboardingStep.create({
      data: {
        onboardingId: onboarding.id,
        stepType: "PRE_DEBIT_REMINDER_EMAIL",
        channel: "EMAIL",
        status: "SCHEDULED",
        scheduledAt: reminderDate,
      },
    })

    // Programmer le SMS rappel (J-2 avant prélèvement)
    const smsDate = new Date(firstDebitDate)
    smsDate.setDate(smsDate.getDate() - 2)
    smsDate.setHours(14, 0, 0, 0)

    await prisma.onboardingStep.create({
      data: {
        onboardingId: onboarding.id,
        stepType: "PRE_DEBIT_REMINDER_SMS",
        channel: "SMS",
        status: "SCHEDULED",
        scheduledAt: smsDate,
      },
    })

    return onboarding
  }

  /**
   * Enregistre l'envoi de la confirmation email.
   */
  static async markConfirmationSent(onboardingId: string) {
    return prisma.donorOnboarding.update({
      where: { id: onboardingId },
      data: {
        status: "CONFIRMATION_SENT",
        confirmationSentAt: new Date(),
        touchpoints: { increment: 1 },
      },
    })
  }

  /**
   * Enregistre le résultat de l'appel de bienvenue.
   */
  static async recordWelcomeCall(
    onboardingId: string,
    result: "REACHED" | "VOICEMAIL" | "NO_ANSWER" | "CALLBACK_REQUESTED" | "CANCELLED",
    notes?: string
  ) {
    const data: Record<string, unknown> = {
      welcomeCallAt: new Date(),
      welcomeCallResult: result,
      welcomeCallNotes: notes ?? null,
      touchpoints: { increment: 1 },
    }

    // Si le donateur veut annuler → marquer comme perdu
    if (result === "CANCELLED") {
      data.status = "LOST"
    } else {
      data.status = "WELCOME_CALLED"
    }

    return prisma.donorOnboarding.update({
      where: { id: onboardingId },
      data,
    })
  }

  /**
   * Enregistre l'envoi du kit de bienvenue.
   */
  static async markKitSent(onboardingId: string) {
    return prisma.donorOnboarding.update({
      where: { id: onboardingId },
      data: {
        status: "KIT_SENT",
        kitSentAt: new Date(),
        touchpoints: { increment: 1 },
      },
    })
  }

  /**
   * Enregistre l'envoi du rappel pré-prélèvement.
   */
  static async markReminderSent(onboardingId: string) {
    return prisma.donorOnboarding.update({
      where: { id: onboardingId },
      data: {
        status: "REMINDER_SENT",
        reminderSentAt: new Date(),
        touchpoints: { increment: 1 },
      },
    })
  }

  /**
   * Enregistre le résultat du 1er prélèvement.
   */
  static async recordFirstDebit(
    onboardingId: string,
    result: "SUCCESS" | "INSUFFICIENT_FUNDS" | "ACCOUNT_CLOSED" | "MANDATE_CANCELLED" | "TECHNICAL_ERROR" | "DISPUTED"
  ) {
    const onboarding = await prisma.donorOnboarding.findUniqueOrThrow({
      where: { id: onboardingId },
    })

    if (result === "SUCCESS") {
      const daysToFirstDebit = Math.ceil(
        (Date.now() - new Date(onboarding.signedAt).getTime()) / (1000 * 60 * 60 * 24)
      )

      return prisma.donorOnboarding.update({
        where: { id: onboardingId },
        data: {
          status: "FIRST_DEBIT_OK",
          firstDebitResult: result,
          firstDebitAt: new Date(),
          daysToFirstDebit,
          touchpoints: { increment: 1 },
        },
      })
    }

    // Échec → lancer la séquence de récupération
    return prisma.donorOnboarding.update({
      where: { id: onboardingId },
      data: {
        status: "FIRST_DEBIT_FAILED",
        firstDebitResult: result,
        firstDebitAt: new Date(),
        touchpoints: { increment: 1 },
      },
    })
  }

  /**
   * Marque un onboarding comme récupéré (après échec initial).
   */
  static async markRecovered(onboardingId: string) {
    const onboarding = await prisma.donorOnboarding.findUniqueOrThrow({
      where: { id: onboardingId },
    })

    const daysToFirstDebit = Math.ceil(
      (Date.now() - new Date(onboarding.signedAt).getTime()) / (1000 * 60 * 60 * 24)
    )

    return prisma.donorOnboarding.update({
      where: { id: onboardingId },
      data: {
        status: "RECOVERED",
        secondAttemptAt: new Date(),
        daysToFirstDebit,
      },
    })
  }

  /**
   * Marque un onboarding comme perdu (annulation définitive).
   */
  static async markLost(onboardingId: string) {
    return prisma.donorOnboarding.update({
      where: { id: onboardingId },
      data: { status: "LOST" },
    })
  }

  // ─── QUERIES & REPORTING ────────────────────────────────────────────────

  /**
   * Récupère les onboardings en cours nécessitant une action.
   */
  static async getPendingActions(organizationId?: string) {
    const now = new Date()

    const steps = await prisma.onboardingStep.findMany({
      where: {
        status: "SCHEDULED",
        scheduledAt: { lte: now },
        ...(organizationId && {
          onboarding: {
            adhesion: {
              campaign: { organizationId },
            },
          },
        }),
      },
      include: {
        onboarding: {
          include: {
            adhesion: {
              select: {
                donorFirstName: true,
                donorLastName: true,
                donorEmail: true,
                donorPhone: true,
                monthlyAmount: true,
                campaignId: true,
              },
            },
          },
        },
      },
      orderBy: { scheduledAt: "asc" },
    })

    return steps
  }

  /**
   * Calcule le funnel d'onboarding pour une période donnée.
   */
  static async getFunnel(
    organizationId: string,
    period?: { start: Date; end: Date }
  ): Promise<OnboardingFunnel> {
    const where = {
      adhesion: {
        campaign: { organizationId },
      },
      ...(period && {
        signedAt: {
          gte: period.start,
          lte: period.end,
        },
      }),
    }

    const [
      totalSigned,
      confirmationSent,
      welcomeCalled,
      kitSent,
      reminderSent,
      firstDebitOk,
      firstDebitFailed,
      recovered,
      lost,
      avgDays,
    ] = await Promise.all([
      prisma.donorOnboarding.count({ where }),
      prisma.donorOnboarding.count({
        where: { ...where, confirmationSentAt: { not: null } },
      }),
      prisma.donorOnboarding.count({
        where: { ...where, welcomeCallAt: { not: null } },
      }),
      prisma.donorOnboarding.count({
        where: { ...where, kitSentAt: { not: null } },
      }),
      prisma.donorOnboarding.count({
        where: { ...where, reminderSentAt: { not: null } },
      }),
      prisma.donorOnboarding.count({
        where: { ...where, status: "FIRST_DEBIT_OK" },
      }),
      prisma.donorOnboarding.count({
        where: { ...where, status: "FIRST_DEBIT_FAILED" },
      }),
      prisma.donorOnboarding.count({
        where: { ...where, status: "RECOVERED" },
      }),
      prisma.donorOnboarding.count({
        where: { ...where, status: "LOST" },
      }),
      prisma.donorOnboarding.aggregate({
        where: { ...where, daysToFirstDebit: { not: null } },
        _avg: { daysToFirstDebit: true },
      }),
    ])

    const successTotal = firstDebitOk + recovered
    const conversionRate = totalSigned > 0 ? successTotal / totalSigned : 0

    return {
      totalSigned,
      confirmationSent,
      welcomeCalled,
      kitSent,
      reminderSent,
      firstDebitOk,
      firstDebitFailed,
      recovered,
      lost,
      conversionRate,
      avgDaysToFirstDebit: avgDays._avg.daysToFirstDebit ?? 0,
    }
  }

  /**
   * KPIs résumés pour le dashboard.
   */
  static async getDashboardKPIs(organizationId: string) {
    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    const funnel = await this.getFunnel(organizationId, {
      start: thirtyDaysAgo,
      end: now,
    })

    const pendingActions = await prisma.onboardingStep.count({
      where: {
        status: "SCHEDULED",
        scheduledAt: { lte: now },
        onboarding: {
          adhesion: {
            campaign: { organizationId },
          },
        },
      },
    })

    const inProgress = await prisma.donorOnboarding.count({
      where: {
        adhesion: { campaign: { organizationId } },
        status: {
          in: [
            "SIGNED",
            "CONFIRMATION_SENT",
            "WELCOME_CALLED",
            "KIT_SENT",
            "REMINDER_SENT",
          ],
        },
      },
    })

    return {
      ...funnel,
      pendingActions,
      inProgress,
      firstDebitSuccessRate:
        funnel.totalSigned > 0
          ? (funnel.firstDebitOk + funnel.recovered) /
            (funnel.firstDebitOk + funnel.firstDebitFailed + funnel.recovered || 1)
          : 0,
      cancellationBeforeDebitRate:
        funnel.totalSigned > 0 ? funnel.lost / funnel.totalSigned : 0,
    }
  }

  /**
   * Récupère un onboarding avec tous ses détails pour la vue détaillée.
   */
  static async getDetail(onboardingId: string) {
    return prisma.donorOnboarding.findUniqueOrThrow({
      where: { id: onboardingId },
      include: {
        adhesion: {
          include: {
            campaign: { select: { name: true, client: true } },
            recruiter: { select: { name: true, email: true } },
          },
        },
        steps: {
          orderBy: { scheduledAt: "asc" },
        },
      },
    })
  }

  /**
   * Liste les onboardings filtrés par statut.
   */
  static async list(
    organizationId: string,
    filters?: {
      status?: string
      limit?: number
      offset?: number
    }
  ) {
    return prisma.donorOnboarding.findMany({
      where: {
        adhesion: {
          campaign: { organizationId },
        },
        ...(filters?.status && { status: filters.status as never }),
      },
      include: {
        adhesion: {
          select: {
            donorFirstName: true,
            donorLastName: true,
            donorEmail: true,
            monthlyAmount: true,
            campaign: { select: { name: true } },
          },
        },
        steps: {
          where: { status: "SCHEDULED" },
          orderBy: { scheduledAt: "asc" },
          take: 1, // Prochaine action
        },
      },
      orderBy: { createdAt: "desc" },
      take: filters?.limit ?? 50,
      skip: filters?.offset ?? 0,
    })
  }
}
