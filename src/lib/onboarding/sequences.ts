import type { SequenceStepConfig } from "./types"

/**
 * Séquences d'onboarding prédéfinies.
 * Inspirées du modèle Sage DonorPerfect : chaque étape a un délai,
 * un canal et une action configurée.
 */

export const ONBOARDING_SEQUENCES = {
  /**
   * Séquence standard : accord terrain → 1er prélèvement réussi
   * Timeline: ~30 jours
   */
  standard: {
    name: "Onboarding standard",
    description:
      "Parcours complet du donateur : confirmation, appel bienvenue, kit, rappel, suivi prélèvement",
    steps: [
      {
        stepType: "CONFIRMATION_EMAIL",
        channel: "EMAIL",
        delayDays: 0,
        delayHours: 0, // Immédiat après validation
        config: {
          templateId: "confirmation-adhesion",
          subject: "Merci pour votre engagement !",
        },
      },
      {
        stepType: "WELCOME_CALL",
        channel: "PHONE",
        delayDays: 1,
        delayHours: 10, // J+1 à 10h
        config: {
          assignTo: "team_manager",
          priority: "HIGH",
          script: "welcome_call_standard",
        },
      },
      {
        stepType: "WELCOME_KIT",
        channel: "EMAIL",
        delayDays: 5,
        delayHours: 9,
        config: {
          templateId: "welcome-kit",
          subject: "Découvrez votre impact",
        },
      },
      {
        stepType: "PRE_DEBIT_REMINDER_EMAIL",
        channel: "EMAIL",
        delayDays: -7, // 7 jours AVANT la date de prélèvement
        delayHours: 10,
        config: {
          templateId: "pre-debit-reminder",
          subject: "Votre prélèvement arrive bientôt",
          relativeTo: "firstDebitDate",
        },
      },
      {
        stepType: "PRE_DEBIT_REMINDER_SMS",
        channel: "SMS",
        delayDays: -2, // 2 jours AVANT le prélèvement
        delayHours: 14,
        config: {
          templateId: "pre-debit-sms",
          relativeTo: "firstDebitDate",
        },
      },
      {
        stepType: "POST_DEBIT_THANKS",
        channel: "EMAIL",
        delayDays: 1, // 1 jour APRÈS le prélèvement réussi
        delayHours: 10,
        config: {
          templateId: "first-debit-thanks",
          subject: "Merci ! Votre premier don a bien été prélevé",
          triggeredBy: "FIRST_DEBIT_OK",
        },
      },
      {
        stepType: "IMPACT_REPORT",
        channel: "EMAIL",
        delayDays: 7, // 7 jours APRÈS le 1er prélèvement réussi
        delayHours: 10,
        config: {
          templateId: "first-impact-report",
          subject: "Voici ce que votre don a permis",
          triggeredBy: "FIRST_DEBIT_OK",
        },
      },
    ] as SequenceStepConfig[],
  },

  /**
   * Séquence de récupération après échec du 1er prélèvement
   */
  recovery: {
    name: "Récupération échec prélèvement",
    description: "Séquence bienveillante après un échec de prélèvement",
    steps: [
      {
        stepType: "FAILURE_EMAIL",
        channel: "EMAIL",
        delayDays: 0,
        delayHours: 2, // 2h après l'échec
        config: {
          templateId: "debit-failed-soft",
          subject: "Un petit souci avec votre prélèvement",
        },
      },
      {
        stepType: "FAILURE_CALL",
        channel: "PHONE",
        delayDays: 2,
        delayHours: 14,
        config: {
          assignTo: "team_manager",
          priority: "HIGH",
          script: "recovery_call",
        },
      },
      {
        stepType: "RECOVERY_SMS",
        channel: "SMS",
        delayDays: 5,
        delayHours: 10,
        config: {
          templateId: "recovery-sms",
          body: "Bonjour {{firstName}}, nous n'avons pas réussi à vous joindre. Souhaitez-vous mettre à jour vos coordonnées bancaires ? Répondez OUI ou appelez-nous au {{supportPhone}}.",
        },
      },
    ] as SequenceStepConfig[],
  },

  /**
   * Séquence express (pas d'appel, tout digital)
   * Pour les campagnes digitales ou les petits montants
   */
  express: {
    name: "Onboarding express (digital only)",
    description: "Parcours simplifié sans appel téléphonique",
    steps: [
      {
        stepType: "CONFIRMATION_EMAIL",
        channel: "EMAIL",
        delayDays: 0,
        delayHours: 0,
        config: {
          templateId: "confirmation-adhesion-express",
          subject: "Bienvenue ! Votre engagement est confirmé",
        },
      },
      {
        stepType: "WELCOME_KIT",
        channel: "EMAIL",
        delayDays: 3,
        delayHours: 10,
        config: {
          templateId: "welcome-kit-express",
          subject: "Découvrez l'impact de votre don",
        },
      },
      {
        stepType: "PRE_DEBIT_REMINDER_EMAIL",
        channel: "EMAIL",
        delayDays: -5,
        delayHours: 10,
        config: {
          templateId: "pre-debit-reminder",
          subject: "Rappel : votre prélèvement dans 5 jours",
          relativeTo: "firstDebitDate",
        },
      },
      {
        stepType: "POST_DEBIT_THANKS",
        channel: "EMAIL",
        delayDays: 1,
        delayHours: 10,
        config: {
          templateId: "first-debit-thanks",
          subject: "Merci ! Premier don bien reçu 🎉",
          triggeredBy: "FIRST_DEBIT_OK",
        },
      },
    ] as SequenceStepConfig[],
  },
} as const
