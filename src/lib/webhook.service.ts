/**
 * Outbound Webhook Service
 *
 * Pousse les données d'adhésions vers les CRM des associations clientes
 * de manière quotidienne ou en temps réel.
 *
 * Conforme au CDC Greenpeace :
 * "Les données devront pouvoir être mises à disposition pour être intégrées
 *  dans notre base de données, quotidiennement afin de démarrer les
 *  prélèvements au plus vite."
 *
 * Supporte :
 * - Webhook HTTP POST (JSON)
 * - API descendante (push vers Salesforce, HubSpot, etc.)
 * - CSV automatique par email
 */

export interface WebhookConfig {
  id: string
  organizationId: string
  name: string
  url: string // URL du webhook client
  secret: string // Secret pour signature HMAC
  events: WebhookEvent[] // Événements déclencheurs
  format: "json" | "csv" // Format de payload
  active: boolean
  retryCount: number // Nombre de tentatives max
  lastTriggeredAt?: Date
  lastStatus?: number
}

export type WebhookEvent =
  | "adhesion.created" // Nouvelle adhésion signée
  | "adhesion.validated" // Adhésion validée
  | "adhesion.cancelled" // Adhésion annulée
  | "debit.success" // 1er prélèvement réussi
  | "debit.failed" // Échec prélèvement
  | "daily.export" // Export quotidien automatique
  | "weekly.report" // Rapport hebdomadaire

export interface WebhookPayload {
  event: WebhookEvent
  timestamp: string
  organizationId: string
  data: AdhesionPayload | AdhesionPayload[] | ReportPayload
}

export interface AdhesionPayload {
  // Format Greenpeace-compatible
  externalId: string // ID unique F2F Manager
  firstName: string
  lastName: string
  email: string
  phone: string | null
  address: string | null
  birthDate: string | null
  age: number | null
  iban: string // IBAN complet
  monthlyAmount: number
  signedAt: string // ISO date
  campaignName: string
  missionLocation: string
  missionType: string
  recruiterName: string
  status: string
  debitDay: number // 5 ou 20 (Greenpeace-specific)
}

export interface ReportPayload {
  period: { start: string; end: string }
  totalSignatures: number
  totalValidated: number
  totalHours: number
  adhesionsPerHour: number
  averageDonation: number
  averageAge: number | null
  preAttritionRate: number | null
}

// ─── FONCTIONS ──────────────────────────────────────────────────────────────

/**
 * Signe un payload avec HMAC-SHA256 pour vérification par le client.
 */
export async function signPayload(payload: string, secret: string): Promise<string> {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload))
  return Array.from(new Uint8Array(signature))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("")
}

/**
 * Envoie un webhook vers le CRM client.
 */
export async function sendWebhook(
  config: WebhookConfig,
  payload: WebhookPayload
): Promise<{ success: boolean; status: number; error?: string }> {
  const body = JSON.stringify(payload)
  const signature = await signPayload(body, config.secret)

  try {
    const response = await fetch(config.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-F2F-Signature": `sha256=${signature}`,
        "X-F2F-Event": payload.event,
        "X-F2F-Timestamp": payload.timestamp,
        "User-Agent": "F2F-Manager-Webhook/1.0",
      },
      body,
      signal: AbortSignal.timeout(10000), // 10s timeout
    })

    return {
      success: response.ok,
      status: response.status,
      error: response.ok ? undefined : `HTTP ${response.status}`,
    }
  } catch (error) {
    return {
      success: false,
      status: 0,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

/**
 * Envoie un webhook avec retry (exponential backoff).
 */
export async function sendWebhookWithRetry(
  config: WebhookConfig,
  payload: WebhookPayload,
  maxRetries: number = 3
): Promise<{ success: boolean; attempts: number; lastError?: string }> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const result = await sendWebhook(config, payload)
    if (result.success) {
      return { success: true, attempts: attempt }
    }

    if (attempt < maxRetries) {
      // Exponential backoff: 1s, 4s, 9s
      await new Promise(resolve => setTimeout(resolve, attempt * attempt * 1000))
    } else {
      return { success: false, attempts: attempt, lastError: result.error }
    }
  }

  return { success: false, attempts: maxRetries, lastError: "Max retries exceeded" }
}

/**
 * Formate une adhésion pour l'envoi webhook (format Greenpeace-compatible).
 */
export function formatAdhesionForWebhook(adhesion: {
  id: string
  donorFirstName: string
  donorLastName: string
  donorEmail: string
  donorPhone: string | null
  donorAddress: string | null
  donorBirthDate: Date | string | null
  donorAge: number | null
  iban: string
  monthlyAmount: number
  createdAt: Date | string
  campaign: { name: string }
  recruiter: { name: string }
  status: string
}, missionInfo?: { location: string; missionType: string }): AdhesionPayload {
  // Calcul du jour de prélèvement (5 ou 20 selon la date de signature)
  const signedDay = new Date(adhesion.createdAt).getDate()
  const debitDay = signedDay <= 12 ? 5 : 20

  return {
    externalId: adhesion.id,
    firstName: adhesion.donorFirstName,
    lastName: adhesion.donorLastName,
    email: adhesion.donorEmail,
    phone: adhesion.donorPhone,
    address: adhesion.donorAddress,
    birthDate: adhesion.donorBirthDate ? new Date(adhesion.donorBirthDate).toISOString().split("T")[0] : null,
    age: adhesion.donorAge,
    iban: adhesion.iban,
    monthlyAmount: adhesion.monthlyAmount,
    signedAt: new Date(adhesion.createdAt).toISOString(),
    campaignName: adhesion.campaign.name,
    missionLocation: missionInfo?.location ?? "",
    missionType: missionInfo?.missionType ?? "STREET",
    recruiterName: adhesion.recruiter.name,
    status: adhesion.status,
    debitDay,
  }
}

/**
 * Convertit un lot d'adhésions en CSV (format compatible Salesforce).
 */
export function adhesionsToCSV(adhesions: AdhesionPayload[]): string {
  const headers = [
    "external_id", "first_name", "last_name", "email", "phone",
    "address", "birth_date", "age", "iban", "monthly_amount",
    "signed_at", "campaign", "location", "mission_type",
    "recruiter", "status", "debit_day",
  ]

  const rows = adhesions.map(a => [
    a.externalId,
    `"${a.firstName}"`,
    `"${a.lastName}"`,
    a.email,
    a.phone ?? "",
    `"${(a.address ?? "").replace(/"/g, '""')}"`,
    a.birthDate ?? "",
    a.age?.toString() ?? "",
    a.iban,
    a.monthlyAmount.toString(),
    a.signedAt,
    `"${a.campaignName}"`,
    `"${a.missionLocation}"`,
    a.missionType,
    `"${a.recruiterName}"`,
    a.status,
    a.debitDay.toString(),
  ])

  return [headers.join(","), ...rows.map(r => r.join(","))].join("\n")
}
