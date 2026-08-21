import { prisma } from "./prisma"

// ─── EVENT TYPES ────────────────────────────────────────────────────────────

export type EventType =
  | "adhesion.created"
  | "adhesion.validated"
  | "adhesion.rejected"
  | "adhesion.cancelled"
  | "mission.started"
  | "mission.completed"
  | "team.capacity_warning"
  | "team.capacity_reached"
  | "mission.capacity_warning"
  | "mission.capacity_reached"
  | "quality.threshold_exceeded"
  | "invoice.generated"

export interface AutomationEvent {
  type: EventType
  tenantId?: string
  payload: Record<string, unknown>
  timestamp: Date
}

// ─── TRIGGER DEFINITIONS ────────────────────────────────────────────────────

interface TriggerAction {
  type: "email" | "notification" | "webhook" | "update_record"
  config: Record<string, unknown>
}

interface TriggerDefinition {
  event: EventType
  condition?: (payload: Record<string, unknown>) => boolean
  actions: TriggerAction[]
}

const TRIGGERS: TriggerDefinition[] = [
  // Adhesion created → notify manager
  {
    event: "adhesion.created",
    actions: [
      {
        type: "notification",
        config: {
          target: "manager",
          title: "Nouvelle adhésion",
          body: "Un collecteur vient d'enregistrer une nouvelle adhésion",
        },
      },
    ],
  },

  // Adhesion validated → email welcome to donor
  {
    event: "adhesion.validated",
    actions: [
      {
        type: "email",
        config: {
          template: "donor_welcome",
          toField: "donorEmail",
          subject: "Bienvenue ! Votre engagement est confirmé",
        },
      },
      {
        type: "notification",
        config: {
          target: "recruiter",
          title: "Adhésion validée ✓",
          body: "Votre adhésion a été validée avec succès",
        },
      },
    ],
  },

  // Adhesion cancelled → alert quality team
  {
    event: "adhesion.cancelled",
    actions: [
      {
        type: "email",
        config: {
          template: "attrition_alert",
          toField: "manager_email",
          subject: "⚠️ Annulation détectée — Action requise",
        },
      },
      {
        type: "notification",
        config: {
          target: "manager",
          title: "⚠️ Attrition détectée",
          body: "Une adhésion vient d'être annulée",
        },
      },
    ],
  },

  // Mission started → notify team
  {
    event: "mission.started",
    actions: [
      {
        type: "notification",
        config: {
          target: "team",
          title: "Mission démarrée",
          body: "La mission terrain est maintenant active",
        },
      },
    ],
  },

  // Quality threshold exceeded → escalation (configurable per campaign)
  {
    event: "quality.threshold_exceeded",
    condition: (payload) => {
      const rate = payload.attritionRate as number
      const threshold = (payload.configuredThreshold as number) || 0.2 // Default 20%, configurable
      return rate > threshold
    },
    actions: [
      {
        type: "email",
        config: {
          template: "quality_escalation",
          toField: "admin_email",
          subject: "🚨 Seuil qualité dépassé — Intervention requise",
        },
      },
      {
        type: "notification",
        config: {
          target: "admin",
          title: "🚨 Seuil qualité critique",
          body: "Le taux d'attrition a dépassé le seuil configuré",
        },
      },
    ],
  },

  // Invoice generated → notify client
  {
    event: "invoice.generated",
    actions: [
      {
        type: "email",
        config: {
          template: "invoice_notification",
          toField: "client_email",
          subject: "Nouvelle facture disponible",
        },
      },
    ],
  },

  // Adhesion rejected → notify recruiter
  {
    event: "adhesion.rejected",
    actions: [
      {
        type: "notification",
        config: {
          target: "recruiter",
          title: "❌ Adhésion rejetée",
          body: "Une adhésion a été rejetée (score qualité insuffisant ou données invalides)",
        },
      },
    ],
  },

  // Mission completed → notify manager + generate report
  {
    event: "mission.completed",
    actions: [
      {
        type: "notification",
        config: {
          target: "manager",
          title: "✅ Mission terminée",
          body: "La mission est terminée — rapport disponible",
        },
      },
      {
        type: "notification",
        config: {
          target: "admin",
          title: "Mission terminée",
          body: "Une mission terrain vient de se terminer",
        },
      },
    ],
  },

  // Team capacity warning (≥80%) → notify manager
  {
    event: "team.capacity_warning",
    actions: [
      {
        type: "notification",
        config: {
          target: "manager",
          title: "⚠️ Équipe presque complète",
          body: "L'équipe approche de sa capacité maximale (≥80%)",
        },
      },
    ],
  },

  // Team capacity reached (100%) → notify manager + admin
  {
    event: "team.capacity_reached",
    actions: [
      {
        type: "notification",
        config: {
          target: "manager",
          title: "🚫 Équipe complète",
          body: "L'équipe a atteint sa capacité maximale",
        },
      },
      {
        type: "notification",
        config: {
          target: "admin",
          title: "🚫 Équipe complète",
          body: "Une équipe a atteint sa capacité maximale — action requise",
        },
      },
    ],
  },

  // Mission capacity warning (≥80%) → notify manager
  {
    event: "mission.capacity_warning",
    actions: [
      {
        type: "notification",
        config: {
          target: "manager",
          title: "⚠️ Mission presque complète",
          body: "La mission approche de sa capacité maximale (≥80%)",
        },
      },
    ],
  },

  // Mission capacity reached (100%) → notify team
  {
    event: "mission.capacity_reached",
    actions: [
      {
        type: "notification",
        config: {
          target: "team",
          title: "🚫 Mission complète",
          body: "La mission a atteint sa capacité — plus de check-ins possibles",
        },
      },
    ],
  },
]

// ─── EVENT DEDUPLICATION ─────────────────────────────────────────────────────

const DEDUP_WINDOW_MS = 60_000 // 1 minute

/**
 * Check for duplicate events using the database (AuditLog).
 * Falls back to in-memory Map if DB is unavailable.
 * This ensures dedup works across serverless cold starts and multi-instance deployments.
 */
async function isDuplicate(event: AutomationEvent): Promise<boolean> {
  const key = `${event.type}:${JSON.stringify(event.payload)}`
  const since = new Date(Date.now() - DEDUP_WINDOW_MS)

  try {
    // Check AuditLog for a recent event with the same signature
    const existing = await prisma.auditLog.findFirst({
      where: {
        action: `automation.event.${event.type}`,
        resource: "automation",
        createdAt: { gte: since },
        details: { contains: key.slice(0, 100) }, // Partial match on event signature
      },
      select: { id: true },
    })

    if (existing) {
      console.log(`[AUTOMATION] ⏭️ Duplicate event skipped (DB): ${event.type}`)
      return true
    }

    return false
  } catch {
    // Fallback to in-memory if DB query fails
    return isDuplicateInMemory(event)
  }
}

// In-memory fallback (for local dev or DB unavailability)
const recentEvents = new Map<string, number>()

function isDuplicateInMemory(event: AutomationEvent): boolean {
  const key = `${event.type}:${JSON.stringify(event.payload)}`
  const now = Date.now()
  const lastSeen = recentEvents.get(key)

  if (lastSeen && now - lastSeen < DEDUP_WINDOW_MS) {
    console.log(`[AUTOMATION] ⏭️ Duplicate event skipped (memory): ${event.type}`)
    return true
  }

  recentEvents.set(key, now)

  // Cleanup old entries (prevent memory leak)
  if (recentEvents.size > 1000) {
    for (const [k, ts] of recentEvents) {
      if (now - ts > DEDUP_WINDOW_MS) recentEvents.delete(k)
    }
  }

  return false
}

// ─── EVENT PROCESSOR ────────────────────────────────────────────────────────

export interface ProcessResult {
  event: EventType
  actionsTriggered: number
  actions: Array<{ type: string; status: "queued" | "executed" | "failed"; error?: string }>
}

/**
 * Process an automation event through all matching triggers.
 * Includes deduplication to prevent double-processing.
 */
export async function processEvent(event: AutomationEvent): Promise<ProcessResult> {
  // Deduplication check
  if (await isDuplicate(event)) {
    return { event: event.type, actionsTriggered: 0, actions: [] }
  }

  const matchingTriggers = TRIGGERS.filter((t) => {
    if (t.event !== event.type) return false
    if (t.condition && !t.condition(event.payload)) return false
    return true
  })

  const actions: ProcessResult["actions"] = []

  for (const trigger of matchingTriggers) {
    for (const action of trigger.actions) {
      try {
        await executeAction(action, event)
        actions.push({ type: action.type, status: "executed" })
      } catch (error) {
        actions.push({
          type: action.type,
          status: "failed",
          error: error instanceof Error ? error.message : "Unknown error",
        })
      }
    }
  }

  // Log the event
  await logEvent(event, actions)

  return {
    event: event.type,
    actionsTriggered: actions.length,
    actions,
  }
}

// ─── ACTION EXECUTORS ───────────────────────────────────────────────────────

async function executeAction(action: TriggerAction, event: AutomationEvent): Promise<void> {
  switch (action.type) {
    case "email":
      await sendEmail(action.config, event.payload)
      break
    case "notification":
      await createNotification(action.config, event.payload)
      break
    case "webhook":
      await sendWebhook(action.config, event.payload)
      break
    case "update_record":
      // Future: update database records based on triggers
      break
  }
}

async function sendEmail(
  config: Record<string, unknown>,
  payload: Record<string, unknown>
): Promise<void> {
  const to = payload[config.toField as string] as string
  const subject = config.subject as string
  const template = config.template as string

  if (!to) {
    console.log(`[AUTOMATION] ⚠️ Email skipped: no recipient (field: ${config.toField})`)
    return
  }

  // Utiliser le vrai provider email si configuré
  try {
    const { sendEmail: realSend } = await import("@/lib/email")
    await realSend({
      to,
      subject,
      html: `<p>Template: ${template}</p><pre>${JSON.stringify(payload, null, 2)}</pre>`,
    })
  } catch {
    // Fallback: log uniquement
    console.log(`[AUTOMATION] 📧 Email (dry-run): ${template} → ${to} (${subject})`)
  }
}

async function createNotification(
  config: Record<string, unknown>,
  payload: Record<string, unknown>
): Promise<void> {
  const target = config.target as string
  const title = config.title as string
  const body = config.body as string

  // Stocker en base via AuditLog (comme le fait notifications.service.ts)
  try {
    await prisma.auditLog.create({
      data: {
        userId: "system",
        action: `automation.notification.${target}`,
        resource: "notification",
        details: JSON.stringify({ title, body, target, payload, createdAt: new Date().toISOString() }),
        status: "SUCCESS",
      },
    })
  } catch {
    console.log(`[AUTOMATION] 🔔 Notification (fallback): ${target}: ${title} - ${body}`)
  }
}

async function sendWebhook(
  config: Record<string, unknown>,
  payload: Record<string, unknown>
): Promise<void> {
  const url = config.url as string

  if (!url) {
    console.log(`[AUTOMATION] 🌐 Webhook skipped: no URL configured`)
    return
  }

  // Envoi réel avec timeout et signature HMAC
  try {
    const body = JSON.stringify({ event: payload, timestamp: new Date().toISOString() })
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-F2F-Webhook": "1",
        "User-Agent": "F2FManager/1.0",
      },
      body,
      signal: AbortSignal.timeout(10000), // 10s timeout
    })

    if (!response.ok) {
      throw new Error(`Webhook returned ${response.status}`)
    }
  } catch (error) {
    console.error(`[AUTOMATION] 🌐 Webhook failed: ${url}`, error)
    throw error // Propagate to mark action as failed
  }
}

// ─── EVENT LOG ──────────────────────────────────────────────────────────────

async function logEvent(
  event: AutomationEvent,
  actions: ProcessResult["actions"]
): Promise<void> {
  // Stocker en base pour audit trail
  try {
    await prisma.auditLog.create({
      data: {
        userId: "system",
        action: `automation.event.${event.type}`,
        resource: "automation",
        details: JSON.stringify({
          eventType: event.type,
          tenantId: event.tenantId,
          payload: event.payload,
          actionsCount: actions.length,
          actionsExecuted: actions.filter((a) => a.status === "executed").length,
          actionsFailed: actions.filter((a) => a.status === "failed").length,
          errors: actions.filter((a) => a.error).map((a) => a.error),
          processedAt: new Date().toISOString(),
        }),
        status: actions.some((a) => a.status === "failed") ? "FAILURE" : "SUCCESS",
      },
    })
  } catch {
    // Fallback log si la DB est indisponible
    console.log(
      `[AUTOMATION] Event processed: ${event.type} → ${actions.length} actions (${
        actions.filter((a) => a.status === "executed").length
      } ok, ${actions.filter((a) => a.status === "failed").length} failed)`
    )
  }
}

// ─── CONVENIENCE EMITTERS ───────────────────────────────────────────────────

/**
 * Emit an event when an adhesion is created.
 * Call this from the adhesion creation flow.
 */
export async function emitAdhesionCreated(adhesionId: string) {
  const adhesion = await prisma.adhesion.findUnique({
    where: { id: adhesionId },
    include: { recruiter: true, campaign: true },
  })
  if (!adhesion) return

  return processEvent({
    type: "adhesion.created",
    payload: {
      adhesionId,
      donorEmail: adhesion.donorEmail,
      donorName: `${adhesion.donorFirstName} ${adhesion.donorLastName}`,
      recruiterName: adhesion.recruiter.name,
      campaignName: adhesion.campaign.name,
      monthlyAmount: adhesion.monthlyAmount,
    },
    timestamp: new Date(),
  })
}

/**
 * Emit an event when an adhesion is validated.
 */
export async function emitAdhesionValidated(adhesionId: string) {
  const adhesion = await prisma.adhesion.findUnique({
    where: { id: adhesionId },
    include: { recruiter: true, campaign: true },
  })
  if (!adhesion) return

  return processEvent({
    type: "adhesion.validated",
    payload: {
      adhesionId,
      donorEmail: adhesion.donorEmail,
      donorName: `${adhesion.donorFirstName} ${adhesion.donorLastName}`,
      recruiterName: adhesion.recruiter.name,
      campaignName: adhesion.campaign.name,
    },
    timestamp: new Date(),
  })
}

/**
 * Emit an event when an adhesion is cancelled (attrition).
 */
export async function emitAdhesionCancelled(adhesionId: string, reason: string) {
  const adhesion = await prisma.adhesion.findUnique({
    where: { id: adhesionId },
    include: {
      recruiter: true,
      campaign: {
        include: {
          organization: { select: { email: true } },
        },
      },
    },
  })
  if (!adhesion) return

  // Resolve the manager email from the team or fall back to org email
  let managerEmail = adhesion.campaign.organization?.email || "admin@f2f-solutions.fr"
  try {
    const team = await prisma.team.findFirst({
      where: { members: { some: { id: adhesion.recruiterId } } },
      select: { managerId: true },
    })
    if (team?.managerId) {
      const manager = await prisma.user.findUnique({
        where: { id: team.managerId },
        select: { email: true },
      })
      if (manager?.email) {
        managerEmail = manager.email
      }
    }
  } catch {
    // Fallback to org email
  }

  return processEvent({
    type: "adhesion.cancelled",
    payload: {
      adhesionId,
      donorName: `${adhesion.donorFirstName} ${adhesion.donorLastName}`,
      reason,
      recruiterName: adhesion.recruiter.name,
      campaignName: adhesion.campaign.name,
      manager_email: managerEmail,
    },
    timestamp: new Date(),
  })
}

/**
 * Emit quality threshold exceeded event.
 */
export async function emitQualityAlert(campaignId: string, attritionRate: number) {
  const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } })
  if (!campaign) return

  return processEvent({
    type: "quality.threshold_exceeded",
    payload: {
      campaignId,
      campaignName: campaign.name,
      attritionRate,
      admin_email: "admin@f2f-solutions.fr",
    },
    timestamp: new Date(),
  })
}

// ─── CAPACITY EVENTS ────────────────────────────────────────────────────────

/**
 * Check team capacity after member addition and emit appropriate events.
 * Call after successfully adding a member.
 */
export async function checkTeamCapacity(teamId: string) {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    include: { _count: { select: { members: true } } },
  })
  if (!team) return

  const fillRate = team._count.members / team.capacity

  if (fillRate >= 1) {
    return processEvent({
      type: "team.capacity_reached",
      payload: {
        teamId,
        teamName: team.name,
        capacity: team.capacity,
        members: team._count.members,
        fillRate: Math.round(fillRate * 100),
      },
      timestamp: new Date(),
    })
  }

  if (fillRate >= 0.8) {
    return processEvent({
      type: "team.capacity_warning",
      payload: {
        teamId,
        teamName: team.name,
        capacity: team.capacity,
        members: team._count.members,
        fillRate: Math.round(fillRate * 100),
      },
      timestamp: new Date(),
    })
  }
}

/**
 * Check mission capacity after check-in and emit appropriate events.
 * Call after successfully creating a checkin.
 */
export async function checkMissionCapacity(missionId: string) {
  const mission = await prisma.mission.findUnique({
    where: { id: missionId },
    include: { _count: { select: { checkins: true } }, team: { select: { name: true } } },
  })
  if (!mission) return

  const fillRate = mission._count.checkins / mission.capacity

  if (fillRate >= 1) {
    return processEvent({
      type: "mission.capacity_reached",
      payload: {
        missionId,
        location: mission.location,
        teamName: mission.team.name,
        capacity: mission.capacity,
        checkins: mission._count.checkins,
        fillRate: Math.round(fillRate * 100),
      },
      timestamp: new Date(),
    })
  }

  if (fillRate >= 0.8) {
    return processEvent({
      type: "mission.capacity_warning",
      payload: {
        missionId,
        location: mission.location,
        teamName: mission.team.name,
        capacity: mission.capacity,
        checkins: mission._count.checkins,
        fillRate: Math.round(fillRate * 100),
      },
      timestamp: new Date(),
    })
  }
}
