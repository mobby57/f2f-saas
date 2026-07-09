import { prisma } from "@/lib/prisma"

/**
 * Service de notifications réseau
 * 
 * Gère les alertes et notifications entre MS Conseil, les PME partenaires et les ONG.
 * Stocke en base + envoi email optionnel.
 */

export type NotificationType =
  | "CONTRACT_AVAILABLE"      // Nouveau contrat dispo pour une PME
  | "CONTRACT_ASSIGNED"       // Un contrat a été attribué à une PME
  | "CONTRACT_REVOKED"        // Attribution retirée
  | "QUALITY_ALERT"           // Score qualité en baisse
  | "QUALITY_IMPROVED"        // Score qualité en hausse
  | "CERTIFICATION_UP"        // Montée de certification
  | "CERTIFICATION_DOWN"      // Descente de certification
  | "CERTIFICATION_EXPIRING"  // Certification expire bientôt
  | "APPLICATION_STATUS"      // Changement de statut candidature
  | "ACCOMPANIMENT_STEP"      // Nouvelle étape à compléter
  | "ACCOMPANIMENT_COMPLETE"  // Plan d'accompagnement terminé
  | "INVOICE_ISSUED"          // Facture émise
  | "INVOICE_PAID"            // Facture payée
  | "PARTNER_SUSPENDED"       // Partenaire suspendu
  | "NETWORK_ANNOUNCEMENT"    // Annonce générale réseau

export type NotificationPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"

export type NotificationTarget =
  | { type: "organization"; organizationId: string }
  | { type: "user"; userId: string }
  | { type: "role"; role: string; organizationId?: string }
  | { type: "all_partners" }
  | { type: "admin" }

export interface NotificationPayload {
  type: NotificationType
  priority: NotificationPriority
  title: string
  message: string
  target: NotificationTarget
  metadata?: Record<string, any> // Données supplémentaires (contractId, certLevel, etc.)
  actionUrl?: string // Lien vers l'action à effectuer
  actionLabel?: string
}

/**
 * Envoyer une notification
 */
export async function sendNotification(payload: NotificationPayload): Promise<void> {
  // 1. Résoudre les destinataires
  const recipients = await resolveRecipients(payload.target)

  // 2. Créer les notifications en base
  if (recipients.length > 0) {
    await prisma.auditLog.createMany({
      data: recipients.map((userId) => ({
        userId,
        action: `notification.${payload.type.toLowerCase()}`,
        resource: "notification",
        details: JSON.stringify({
          title: payload.title,
          message: payload.message,
          priority: payload.priority,
          metadata: payload.metadata,
          actionUrl: payload.actionUrl,
          actionLabel: payload.actionLabel,
          read: false,
        }),
        status: "SUCCESS",
      })),
    })
  }

  // 3. Envoyer par email pour les notifications HIGH/CRITICAL
  if (payload.priority === "HIGH" || payload.priority === "CRITICAL") {
    await sendEmailNotifications(recipients, payload)
  }
}

/**
 * Notifications spécifiques au module orchestrateur
 */
export const NetworkNotifications = {
  /**
   * Notifier les PME éligibles qu'un nouveau contrat est disponible
   */
  async contractAvailable(contract: {
    id: string
    reference: string
    clientName: string
    volumeTarget: number
    zones: string[]
  }): Promise<void> {
    await sendNotification({
      type: "CONTRACT_AVAILABLE",
      priority: "MEDIUM",
      title: `Nouveau contrat disponible : ${contract.clientName}`,
      message: `Un contrat de ${contract.volumeTarget} adhésions est disponible (zones : ${contract.zones.join(", ") || "toutes"}). Consultez les détails pour voir si vous êtes éligible.`,
      target: { type: "all_partners" },
      metadata: { contractId: contract.id, reference: contract.reference },
      actionUrl: `/dashboard/contracts/${contract.id}`,
      actionLabel: "Voir le contrat",
    })
  },

  /**
   * Notifier une PME qu'un contrat lui a été attribué
   */
  async contractAssigned(assignment: {
    organizationId: string
    contractReference: string
    clientName: string
    volumeAssigned: number
    zones: string[]
  }): Promise<void> {
    await sendNotification({
      type: "CONTRACT_ASSIGNED",
      priority: "HIGH",
      title: `Contrat attribué : ${assignment.clientName}`,
      message: `Vous avez été sélectionné pour ${assignment.volumeAssigned} adhésions sur le contrat ${assignment.contractReference} (zones : ${assignment.zones.join(", ")}). Préparez votre équipe !`,
      target: { type: "organization", organizationId: assignment.organizationId },
      metadata: { contractReference: assignment.contractReference, volume: assignment.volumeAssigned },
      actionUrl: `/dashboard/missions`,
      actionLabel: "Planifier les missions",
    })
  },

  /**
   * Alerte qualité — score en baisse pour un partenaire
   */
  async qualityAlert(alert: {
    organizationId: string
    organizationName: string
    metric: string
    currentValue: number
    threshold: number
    trend: "declining" | "critical"
  }): Promise<void> {
    const isCritical = alert.trend === "critical"

    // Notifier le partenaire
    await sendNotification({
      type: "QUALITY_ALERT",
      priority: isCritical ? "CRITICAL" : "HIGH",
      title: isCritical
        ? `⚠️ Qualité critique : ${alert.metric}`
        : `📉 Qualité en baisse : ${alert.metric}`,
      message: `Votre ${alert.metric} est à ${(alert.currentValue * 100).toFixed(0)}% (seuil : ${(alert.threshold * 100).toFixed(0)}%). ${
        isCritical ? "Risque de dégradation de certification." : "Surveillez vos indicateurs."
      }`,
      target: { type: "organization", organizationId: alert.organizationId },
      metadata: { metric: alert.metric, value: alert.currentValue, threshold: alert.threshold },
      actionUrl: `/dashboard/quality`,
      actionLabel: "Voir ma qualité",
    })

    // Notifier MS Conseil (admin)
    await sendNotification({
      type: "QUALITY_ALERT",
      priority: isCritical ? "CRITICAL" : "MEDIUM",
      title: `Qualité ${isCritical ? "critique" : "en baisse"} : ${alert.organizationName}`,
      message: `${alert.organizationName} — ${alert.metric} à ${(alert.currentValue * 100).toFixed(0)}% (seuil ${(alert.threshold * 100).toFixed(0)}%)`,
      target: { type: "admin" },
      metadata: { orgId: alert.organizationId, orgName: alert.organizationName, metric: alert.metric, value: alert.currentValue, threshold: alert.threshold, trend: alert.trend },
      actionUrl: `/dashboard/orchestrator/partners`,
      actionLabel: "Voir le partenaire",
    })
  },

  /**
   * Changement de certification
   */
  async certificationChanged(change: {
    organizationId: string
    organizationName: string
    previousLevel: string | null
    newLevel: string
    direction: "up" | "down"
  }): Promise<void> {
    const isUp = change.direction === "up"

    await sendNotification({
      type: isUp ? "CERTIFICATION_UP" : "CERTIFICATION_DOWN",
      priority: isUp ? "MEDIUM" : "HIGH",
      title: isUp
        ? `🏅 Félicitations ! Certification ${change.newLevel}`
        : `⚠️ Certification dégradée → ${change.newLevel}`,
      message: isUp
        ? `Votre niveau passe de ${change.previousLevel || "aucun"} à ${change.newLevel}. De nouveaux contrats vous sont accessibles.`
        : `Votre niveau passe de ${change.previousLevel} à ${change.newLevel}. Améliorez vos indicateurs qualité pour remonter.`,
      target: { type: "organization", organizationId: change.organizationId },
      metadata: change,
      actionUrl: `/dashboard/certification`,
      actionLabel: "Voir ma certification",
    })

    // Notifier admin
    await sendNotification({
      type: isUp ? "CERTIFICATION_UP" : "CERTIFICATION_DOWN",
      priority: "LOW",
      title: `Certification ${isUp ? "↑" : "↓"} : ${change.organizationName} → ${change.newLevel}`,
      message: `${change.previousLevel || "—"} → ${change.newLevel}`,
      target: { type: "admin" },
      metadata: change,
    })
  },

  /**
   * Notification d'avancement accompagnement
   */
  async accompanimentStepDue(step: {
    organizationId: string
    stepTitle: string
    planPhase: string
  }): Promise<void> {
    await sendNotification({
      type: "ACCOMPANIMENT_STEP",
      priority: "MEDIUM",
      title: `Prochaine étape : ${step.stepTitle}`,
      message: `Votre plan d'accompagnement (phase : ${step.planPhase}) a une nouvelle étape à compléter.`,
      target: { type: "organization", organizationId: step.organizationId },
      metadata: step,
      actionUrl: `/dashboard`,
      actionLabel: "Voir mon plan",
    })
  },

  /**
   * Facture émise
   */
  async invoiceIssued(invoice: {
    organizationId: string
    invoiceNumber: string
    amount: number
    type: "retrocession" | "platform"
  }): Promise<void> {
    await sendNotification({
      type: "INVOICE_ISSUED",
      priority: "LOW",
      title: `Facture ${invoice.invoiceNumber} émise`,
      message: `${invoice.type === "retrocession" ? "Rétrocession" : "Abonnement"} : ${invoice.amount.toLocaleString("fr-FR")} €. Disponible en téléchargement.`,
      target: { type: "organization", organizationId: invoice.organizationId },
      metadata: { invoiceNumber: invoice.invoiceNumber, amount: invoice.amount },
      actionUrl: `/dashboard/billing`,
      actionLabel: "Voir mes factures",
    })
  },

  /**
   * Annonce réseau (broadcast à tous les partenaires)
   */
  async networkAnnouncement(announcement: {
    title: string
    message: string
    actionUrl?: string
  }): Promise<void> {
    await sendNotification({
      type: "NETWORK_ANNOUNCEMENT",
      priority: "LOW",
      title: announcement.title,
      message: announcement.message,
      target: { type: "all_partners" },
      actionUrl: announcement.actionUrl,
    })
  },
}

/**
 * Résoudre les IDs des destinataires à partir du target
 */
async function resolveRecipients(target: NotificationTarget): Promise<string[]> {
  switch (target.type) {
    case "user":
      return [target.userId]

    case "organization": {
      const users = await prisma.user.findMany({
        where: { organizationId: target.organizationId, role: { in: ["MANAGER", "ADMIN"] } },
        select: { id: true },
      })
      return users.map((u) => u.id)
    }

    case "role": {
      const where: any = { role: target.role }
      if (target.organizationId) where.organizationId = target.organizationId
      const users = await prisma.user.findMany({ where, select: { id: true } })
      return users.map((u) => u.id)
    }

    case "all_partners": {
      // Tous les MANAGER de toutes les organisations (sauf admin org)
      const users = await prisma.user.findMany({
        where: { role: "MANAGER", organizationId: { not: null } },
        select: { id: true },
      })
      return users.map((u) => u.id)
    }

    case "admin": {
      const admins = await prisma.user.findMany({
        where: { role: "ADMIN" },
        select: { id: true },
      })
      return admins.map((u) => u.id)
    }

    default:
      return []
  }
}

/**
 * Envoyer les notifications par email (pour HIGH/CRITICAL)
 */
async function sendEmailNotifications(
  recipientIds: string[],
  payload: NotificationPayload
): Promise<void> {
  // Récupérer les emails
  const users = await prisma.user.findMany({
    where: { id: { in: recipientIds } },
    select: { email: true, name: true },
  })

  // Import dynamique pour éviter les dépendances circulaires
  try {
    // sendEmail est dans src/lib/email.ts (pas le dossier email/)
    const emailModule = await import("../lib/email")
    for (const user of users) {
      await emailModule.sendEmail({
        to: user.email,
        subject: `[F2F Manager] ${payload.title}`,
        html: buildEmailHtml(payload, user.name),
      }).catch(() => {
        // Silent fail pour les emails — la notification est déjà en base
      })
    }
  } catch {
    // Email service non configuré — pas bloquant
  }
}

function buildEmailHtml(payload: NotificationPayload, userName: string): string {
  return `
    <div style="font-family: -apple-system, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="border-bottom: 2px solid #2563eb; padding-bottom: 12px; margin-bottom: 20px;">
        <strong style="font-size: 16px;">F2F Manager</strong>
        <span style="color: #6b7280; font-size: 12px; margin-left: 8px;">Réseau de collecte</span>
      </div>
      <p style="color: #374151;">Bonjour ${userName},</p>
      <h2 style="color: #111827; font-size: 18px; margin: 16px 0 8px;">${payload.title}</h2>
      <p style="color: #4b5563; line-height: 1.6;">${payload.message}</p>
      ${payload.actionUrl ? `
        <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}${payload.actionUrl}" 
           style="display: inline-block; margin-top: 16px; padding: 10px 20px; background: #2563eb; color: white; text-decoration: none; border-radius: 6px; font-size: 14px;">
          ${payload.actionLabel || "Voir dans F2F Manager"}
        </a>
      ` : ""}
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
      <p style="color: #9ca3af; font-size: 12px;">
        MS Conseils — F2F Manager<br/>
        Vous recevez cet email car vous faites partie du réseau.
      </p>
    </div>
  `
}
