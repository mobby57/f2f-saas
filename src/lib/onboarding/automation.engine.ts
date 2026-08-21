import { prisma } from "../prisma"
import { OnboardingService } from "./onboarding.service"
import { getEmailProvider } from "./providers/email.provider"
import { getSmsProvider } from "./providers/sms.provider"

/**
 * Moteur d'automation pour l'exécution des étapes d'onboarding.
 *
 * Inspiré du modèle Sage Ai :
 * - Exécution automatique des étapes planifiées
 * - Gestion des transitions d'état
 * - Réaction aux événements (webhooks paiement)
 *
 * Ce moteur est conçu pour être appelé par un cron job
 * (Vercel Cron, ou un worker externe).
 */
export class OnboardingAutomation {
  /**
   * Traite toutes les étapes en attente dont la date est passée.
   * À appeler toutes les 5-15 minutes via un cron.
   * 
   * @param organizationId - Si fourni, ne traite que les steps de cette org (tenant isolation)
   */
  static async processScheduledSteps(organizationId?: string) {
    const now = new Date()

    const where: Record<string, unknown> = {
      status: "SCHEDULED",
      scheduledAt: { lte: now },
    }

    // Tenant isolation: filter by organization if provided
    if (organizationId) {
      where.onboarding = {
        adhesion: {
          campaign: {
            organizationId,
          },
        },
      }
    }

    const pendingSteps = await prisma.onboardingStep.findMany({
      where,
      include: {
        onboarding: {
          include: {
            adhesion: {
              include: {
                campaign: { select: { organizationId: true } },
              },
            },
          },
        },
      },
      orderBy: { scheduledAt: "asc" },
      take: 50, // Batch de 50 pour éviter les surcharges
    })

    const results = []

    for (const step of pendingSteps) {
      try {
        await this.executeStep(step)
        results.push({ stepId: step.id, status: "executed" })
      } catch (error) {
        // Marquer comme échoué mais ne pas bloquer les autres
        await prisma.onboardingStep.update({
          where: { id: step.id },
          data: {
            status: "FAILED",
            result: JSON.stringify({
              error: error instanceof Error ? error.message : "Unknown error",
              at: new Date().toISOString(),
            }),
          },
        })
        results.push({ stepId: step.id, status: "failed", error })
      }
    }

    return {
      processed: results.length,
      executed: results.filter((r) => r.status === "executed").length,
      failed: results.filter((r) => r.status === "failed").length,
    }
  }

  /**
   * Exécute une étape individuelle selon son type.
   */
  private static async executeStep(step: {
    id: string
    stepType: string
    channel: string
    onboarding: {
      id: string
      adhesion: {
        donorFirstName: string
        donorLastName: string
        donorEmail: string
        donorPhone: string | null
        monthlyAmount: number
      }
    }
  }) {
    const { onboarding } = step
    const { adhesion } = onboarding

    switch (step.stepType) {
      case "CONFIRMATION_EMAIL":
        await this.sendEmail({
          to: adhesion.donorEmail,
          template: "confirmation-adhesion",
          data: {
            firstName: adhesion.donorFirstName,
            lastName: adhesion.donorLastName,
            amount: adhesion.monthlyAmount,
          },
        })
        await OnboardingService.markConfirmationSent(onboarding.id)
        break

      case "WELCOME_KIT":
        await this.sendEmail({
          to: adhesion.donorEmail,
          template: "welcome-kit",
          data: {
            firstName: adhesion.donorFirstName,
            amount: adhesion.monthlyAmount,
          },
        })
        await OnboardingService.markKitSent(onboarding.id)
        break

      case "PRE_DEBIT_REMINDER_EMAIL":
        await this.sendEmail({
          to: adhesion.donorEmail,
          template: "pre-debit-reminder",
          data: {
            firstName: adhesion.donorFirstName,
            amount: adhesion.monthlyAmount,
          },
        })
        await OnboardingService.markReminderSent(onboarding.id)
        break

      case "PRE_DEBIT_REMINDER_SMS":
        if (adhesion.donorPhone) {
          await this.sendSMS({
            to: adhesion.donorPhone,
            template: "pre-debit-sms",
            data: {
              firstName: adhesion.donorFirstName,
              amount: adhesion.monthlyAmount,
            },
          })
        }
        break

      case "POST_DEBIT_THANKS":
        await this.sendEmail({
          to: adhesion.donorEmail,
          template: "first-debit-thanks",
          data: {
            firstName: adhesion.donorFirstName,
            amount: adhesion.monthlyAmount,
          },
        })
        break

      case "FAILURE_EMAIL":
        await this.sendEmail({
          to: adhesion.donorEmail,
          template: "debit-failed-soft",
          data: {
            firstName: adhesion.donorFirstName,
          },
        })
        break

      case "RECOVERY_SMS":
        if (adhesion.donorPhone) {
          await this.sendSMS({
            to: adhesion.donorPhone,
            template: "recovery-sms",
            data: {
              firstName: adhesion.donorFirstName,
            },
          })
        }
        break

      case "WELCOME_CALL":
      case "FAILURE_CALL":
        // Les appels créent une tâche, ils ne sont pas exécutés automatiquement
        // On marque juste l'étape comme exécutée (= tâche créée)
        break

      case "IMPACT_REPORT":
        await this.sendEmail({
          to: adhesion.donorEmail,
          template: "first-impact-report",
          data: {
            firstName: adhesion.donorFirstName,
            amount: adhesion.monthlyAmount,
          },
        })
        break
    }

    // Marquer l'étape comme exécutée
    await prisma.onboardingStep.update({
      where: { id: step.id },
      data: {
        status: "EXECUTED",
        executedAt: new Date(),
      },
    })
  }

  /**
   * Réagit à un événement de paiement (webhook Stripe/GoCardless).
   * Programme les étapes suivantes selon le résultat.
   */
  static async handlePaymentEvent(
    adhesionId: string,
    event: "payment.success" | "payment.failed",
    details?: { failureReason?: string }
  ) {
    const onboarding = await prisma.donorOnboarding.findFirst({
      where: { adhesionId },
    })

    if (!onboarding) return null

    if (event === "payment.success") {
      // Enregistrer le succès
      await OnboardingService.recordFirstDebit(onboarding.id, "SUCCESS")

      // Programmer le remerciement post-prélèvement (J+1)
      const thanksDate = new Date()
      thanksDate.setDate(thanksDate.getDate() + 1)
      thanksDate.setHours(10, 0, 0, 0)

      await prisma.onboardingStep.create({
        data: {
          onboardingId: onboarding.id,
          stepType: "POST_DEBIT_THANKS",
          channel: "EMAIL",
          status: "SCHEDULED",
          scheduledAt: thanksDate,
        },
      })

      // Programmer le rapport d'impact (J+7)
      const impactDate = new Date()
      impactDate.setDate(impactDate.getDate() + 7)
      impactDate.setHours(10, 0, 0, 0)

      await prisma.onboardingStep.create({
        data: {
          onboardingId: onboarding.id,
          stepType: "IMPACT_REPORT",
          channel: "EMAIL",
          status: "SCHEDULED",
          scheduledAt: impactDate,
        },
      })

      return { status: "success_handled" }
    }

    if (event === "payment.failed") {
      // Déterminer la raison
      const reason = this.mapFailureReason(details?.failureReason)
      await OnboardingService.recordFirstDebit(onboarding.id, reason)

      // Programmer la séquence de récupération
      // Email doux (2h après)
      const failEmailDate = new Date()
      failEmailDate.setHours(failEmailDate.getHours() + 2)

      await prisma.onboardingStep.create({
        data: {
          onboardingId: onboarding.id,
          stepType: "FAILURE_EMAIL",
          channel: "EMAIL",
          status: "SCHEDULED",
          scheduledAt: failEmailDate,
        },
      })

      // Appel de récupération (J+2)
      const callDate = new Date()
      callDate.setDate(callDate.getDate() + 2)
      callDate.setHours(14, 0, 0, 0)

      await prisma.onboardingStep.create({
        data: {
          onboardingId: onboarding.id,
          stepType: "FAILURE_CALL",
          channel: "PHONE",
          status: "SCHEDULED",
          scheduledAt: callDate,
        },
      })

      // SMS de récupération (J+5)
      const smsDate = new Date()
      smsDate.setDate(smsDate.getDate() + 5)
      smsDate.setHours(10, 0, 0, 0)

      await prisma.onboardingStep.create({
        data: {
          onboardingId: onboarding.id,
          stepType: "RECOVERY_SMS",
          channel: "SMS",
          status: "SCHEDULED",
          scheduledAt: smsDate,
        },
      })

      return { status: "failure_handled", reason }
    }

    return null
  }

  /**
   * Mappe les codes d'erreur Stripe/GoCardless vers nos enums.
   */
  private static mapFailureReason(
    reason?: string
  ): "INSUFFICIENT_FUNDS" | "ACCOUNT_CLOSED" | "MANDATE_CANCELLED" | "TECHNICAL_ERROR" | "DISPUTED" {
    if (!reason) return "TECHNICAL_ERROR"

    const mapping: Record<string, "INSUFFICIENT_FUNDS" | "ACCOUNT_CLOSED" | "MANDATE_CANCELLED" | "TECHNICAL_ERROR" | "DISPUTED"> = {
      insufficient_funds: "INSUFFICIENT_FUNDS",
      no_account: "ACCOUNT_CLOSED",
      account_closed: "ACCOUNT_CLOSED",
      mandate_cancelled: "MANDATE_CANCELLED",
      authorization_revoked: "MANDATE_CANCELLED",
      disputed: "DISPUTED",
      charge_disputed: "DISPUTED",
    }

    return mapping[reason] ?? "TECHNICAL_ERROR"
  }

  // ─── COMMUNICATION ADAPTERS ─────────────────────────────────────────────

  /**
   * Envoie un email via Brevo.
   * Fallback en mode console.log si le provider n'est pas configuré.
   */
  private static async sendEmail(params: {
    to: string
    template: string
    data: Record<string, unknown>
  }) {
    if (!process.env.BREVO_API_KEY) {
      console.log(
        `[EMAIL][DRY-RUN] To: ${params.to}, Template: ${params.template}`,
        params.data
      )
      return
    }

    const provider = getEmailProvider()
    const result = await provider.send(params)

    if (!result.success) {
      throw new Error(`Email send failed: ${result.error}`)
    }
  }

  /**
   * Envoie un SMS via Twilio.
   * Fallback en mode console.log si le provider n'est pas configuré.
   */
  private static async sendSMS(params: {
    to: string
    template: string
    data: Record<string, unknown>
  }) {
    if (!process.env.TWILIO_ACCOUNT_SID) {
      console.log(
        `[SMS][DRY-RUN] To: ${params.to}, Template: ${params.template}`,
        params.data
      )
      return
    }

    const provider = getSmsProvider()
    const result = await provider.send(params)

    if (!result.success) {
      throw new Error(`SMS send failed: ${result.error}`)
    }
  }
}
