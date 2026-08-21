/**
 * CRM Integration Service
 *
 * Synchronisation bidirectionnelle avec Salesforce et HubSpot.
 *
 * PUSH (F2F Manager → CRM) :
 * - Nouvelle adhésion validée → Créer contact + don dans le CRM
 * - Annulation → Mettre à jour le statut dans le CRM
 * - Qualité (checkpoint) → Mettre à jour les champs custom
 *
 * PULL (CRM → F2F Manager) :
 * - Webhook entrant : annulation, changement de coordonnées, RIB
 * - Sync planifiée : récupérer les statuts de prélèvement
 */

import { prisma } from "./prisma"
import { z } from "zod"

// ─── TYPES ──────────────────────────────────────────────────────────────────

export type CRMProvider = "salesforce" | "hubspot" | "custom"

export interface CRMConfig {
  id: string
  organizationId: string
  provider: CRMProvider
  active: boolean

  // Auth
  apiUrl: string // Base URL de l'API CRM
  clientId?: string
  clientSecret?: string
  accessToken?: string
  refreshToken?: string
  tokenExpiresAt?: Date

  // Mapping des champs
  fieldMapping: CRMFieldMapping

  // Options
  syncDirection: "push" | "pull" | "bidirectional"
  syncEvents: CRMSyncEvent[]
  batchSize: number
  retryCount: number
}

export type CRMSyncEvent =
  | "adhesion.validated"
  | "adhesion.cancelled"
  | "checkpoint.m1"
  | "checkpoint.m3"
  | "checkpoint.m6"
  | "checkpoint.m12"
  | "debit.success"
  | "debit.failed"

export interface CRMFieldMapping {
  // F2F Manager field → CRM field name
  contact: {
    firstName: string
    lastName: string
    email: string
    phone: string
    address: string
    birthDate: string
    iban?: string
  }
  donation: {
    amount: string
    frequency: string
    startDate: string
    status: string
    source: string
    campaignRef: string
    recruiterRef: string
  }
  custom: Record<string, string> // Champs additionnels
}

export interface CRMSyncResult {
  success: boolean
  provider: CRMProvider
  operation: "create" | "update" | "delete"
  externalId?: string // ID dans le CRM
  error?: string
  timestamp: Date
}

const crmConfigSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  provider: z.enum(["salesforce", "hubspot", "custom"]),
  active: z.boolean(),
  apiUrl: z.string().url(),
  clientId: z.string().optional(),
  clientSecret: z.string().optional(),
  accessToken: z.string().optional(),
  refreshToken: z.string().optional(),
  tokenExpiresAt: z.coerce.date().optional(),
  fieldMapping: z.object({
    contact: z.object({
      firstName: z.string(),
      lastName: z.string(),
      email: z.string(),
      phone: z.string(),
      address: z.string(),
      birthDate: z.string(),
      iban: z.string().optional(),
    }),
    donation: z.object({
      amount: z.string(),
      frequency: z.string(),
      startDate: z.string(),
      status: z.string(),
      source: z.string(),
      campaignRef: z.string(),
      recruiterRef: z.string(),
    }),
    custom: z.record(z.string(), z.string()),
  }),
  syncDirection: z.enum(["push", "pull", "bidirectional"]),
  syncEvents: z.array(
    z.enum([
      "adhesion.validated",
      "adhesion.cancelled",
      "checkpoint.m1",
      "checkpoint.m3",
      "checkpoint.m6",
      "checkpoint.m12",
      "debit.success",
      "debit.failed",
    ])
  ),
  batchSize: z.number().int().positive(),
  retryCount: z.number().int().nonnegative(),
})

const crmConfigsSchema = z.array(crmConfigSchema)

// ─── SALESFORCE ADAPTER ─────────────────────────────────────────────────────

export class SalesforceAdapter {
  private config: CRMConfig

  constructor(config: CRMConfig) {
    this.config = config
  }

  /**
   * Rafraîchir le token OAuth2 Salesforce
   */
  async refreshAccessToken(): Promise<string> {
    const response = await fetch(`${this.config.apiUrl}/services/oauth2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        client_id: this.config.clientId!,
        client_secret: this.config.clientSecret!,
        refresh_token: this.config.refreshToken!,
      }),
    })

    if (!response.ok) throw new Error(`Salesforce token refresh failed: ${response.status}`)
    const data = await response.json()
    return data.access_token
  }

  /**
   * Créer ou mettre à jour un contact dans Salesforce
   */
  async upsertContact(adhesion: any): Promise<CRMSyncResult> {
    try {
      const token = await this.getToken()
      const mapping = this.config.fieldMapping.contact

      const contactData: Record<string, any> = {
        [mapping.firstName]: adhesion.donorFirstName,
        [mapping.lastName]: adhesion.donorLastName,
        [mapping.email]: adhesion.donorEmail,
        [mapping.phone]: adhesion.donorPhone,
        [mapping.address]: adhesion.donorAddress,
      }

      if (mapping.birthDate && adhesion.donorBirthDate) {
        contactData[mapping.birthDate] = adhesion.donorBirthDate
      }

      // Upsert par email (clé externe)
      const response = await fetch(
        `${this.config.apiUrl}/services/data/v59.0/sobjects/Contact/Email/${adhesion.donorEmail}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(contactData),
        }
      )

      if (!response.ok && response.status !== 201 && response.status !== 204) {
        const err = await response.text()
        return {
          success: false,
          provider: "salesforce",
          operation: "update",
          error: err,
          timestamp: new Date(),
        }
      }

      return { success: true, provider: "salesforce", operation: "update", timestamp: new Date() }
    } catch (error) {
      return {
        success: false,
        provider: "salesforce",
        operation: "create",
        error: String(error),
        timestamp: new Date(),
      }
    }
  }

  /**
   * Créer un don (Opportunity) dans Salesforce
   */
  async createDonation(adhesion: any, contactId?: string): Promise<CRMSyncResult> {
    try {
      const token = await this.getToken()
      const mapping = this.config.fieldMapping.donation

      const donationData: Record<string, any> = {
        Name: `Don ${adhesion.donorFirstName} ${adhesion.donorLastName} — ${adhesion.id.slice(-6)}`,
        [mapping.amount]: adhesion.monthlyAmount,
        [mapping.frequency]: "Monthly",
        [mapping.startDate]: adhesion.createdAt,
        [mapping.status]: mapStatus(adhesion.status),
        [mapping.source]: "Face-à-face",
        StageName: adhesion.status === "VALIDATED" ? "Closed Won" : "Prospecting",
        CloseDate: new Date().toISOString().split("T")[0],
      }

      if (contactId) donationData.ContactId = contactId

      const response = await fetch(
        `${this.config.apiUrl}/services/data/v59.0/sobjects/Opportunity`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(donationData),
        }
      )

      const result = await response.json()

      if (!response.ok) {
        return {
          success: false,
          provider: "salesforce",
          operation: "create",
          error: JSON.stringify(result),
          timestamp: new Date(),
        }
      }

      return {
        success: true,
        provider: "salesforce",
        operation: "create",
        externalId: result.id,
        timestamp: new Date(),
      }
    } catch (error) {
      return {
        success: false,
        provider: "salesforce",
        operation: "create",
        error: String(error),
        timestamp: new Date(),
      }
    }
  }

  private async getToken(): Promise<string> {
    if (
      this.config.accessToken &&
      this.config.tokenExpiresAt &&
      this.config.tokenExpiresAt > new Date()
    ) {
      return this.config.accessToken
    }
    return this.refreshAccessToken()
  }
}

// ─── HUBSPOT ADAPTER ────────────────────────────────────────────────────────

export class HubSpotAdapter {
  private config: CRMConfig

  constructor(config: CRMConfig) {
    this.config = config
  }

  /**
   * Créer ou mettre à jour un contact dans HubSpot
   */
  async upsertContact(adhesion: any): Promise<CRMSyncResult> {
    try {
      const token = this.config.accessToken
      const mapping = this.config.fieldMapping.contact

      const properties: Record<string, string> = {
        [mapping.firstName]: adhesion.donorFirstName,
        [mapping.lastName]: adhesion.donorLastName,
        [mapping.email]: adhesion.donorEmail,
        [mapping.phone]: adhesion.donorPhone || "",
      }

      if (mapping.address && adhesion.donorAddress) {
        properties[mapping.address] = adhesion.donorAddress
      }

      // Upsert via email
      const response = await fetch(`https://api.hubapi.com/crm/v3/objects/contacts`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          properties,
          idProperty: "email",
        }),
      })

      // Si le contact existe déjà, faire un PATCH
      if (response.status === 409) {
        const existing = await response.json()
        const contactId = existing.id || existing.message?.match(/ID: (\d+)/)?.[1]

        if (contactId) {
          await fetch(`https://api.hubapi.com/crm/v3/objects/contacts/${contactId}`, {
            method: "PATCH",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ properties }),
          })
        }

        return {
          success: true,
          provider: "hubspot",
          operation: "update",
          externalId: contactId,
          timestamp: new Date(),
        }
      }

      if (!response.ok) {
        return {
          success: false,
          provider: "hubspot",
          operation: "create",
          error: await response.text(),
          timestamp: new Date(),
        }
      }

      const result = await response.json()
      return {
        success: true,
        provider: "hubspot",
        operation: "create",
        externalId: result.id,
        timestamp: new Date(),
      }
    } catch (error) {
      return {
        success: false,
        provider: "hubspot",
        operation: "create",
        error: String(error),
        timestamp: new Date(),
      }
    }
  }

  /**
   * Créer un deal (don) dans HubSpot
   */
  async createDeal(adhesion: any): Promise<CRMSyncResult> {
    try {
      const token = this.config.accessToken
      const mapping = this.config.fieldMapping.donation

      const response = await fetch("https://api.hubapi.com/crm/v3/objects/deals", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          properties: {
            dealname: `Don F2F — ${adhesion.donorFirstName} ${adhesion.donorLastName}`,
            [mapping.amount]: String(adhesion.monthlyAmount * 12), // Annualisé
            pipeline: "default",
            dealstage: adhesion.status === "VALIDATED" ? "closedwon" : "appointmentscheduled",
            [mapping.source]: "Face-à-face",
          },
        }),
      })

      if (!response.ok) {
        return {
          success: false,
          provider: "hubspot",
          operation: "create",
          error: await response.text(),
          timestamp: new Date(),
        }
      }

      const result = await response.json()
      return {
        success: true,
        provider: "hubspot",
        operation: "create",
        externalId: result.id,
        timestamp: new Date(),
      }
    } catch (error) {
      return {
        success: false,
        provider: "hubspot",
        operation: "create",
        error: String(error),
        timestamp: new Date(),
      }
    }
  }
}

// ─── SERVICE PRINCIPAL ──────────────────────────────────────────────────────

/**
 * Synchroniser une adhésion vers le CRM de l'ONG cliente
 */
export async function syncAdhesionToCRM(
  adhesionId: string,
  event: CRMSyncEvent
): Promise<CRMSyncResult[]> {
  const adhesion = await prisma.adhesion.findUnique({
    where: { id: adhesionId },
    include: {
      campaign: {
        include: { organization: true },
      },
    },
  })

  if (!adhesion)
    return [
      {
        success: false,
        provider: "custom",
        operation: "create",
        error: "Adhesion not found",
        timestamp: new Date(),
      },
    ]

  // Trouver les configs CRM actives pour cette org
  // Pour l'instant on simule avec les AuditLog (à terme : table CRMConfig dédiée)
  const configs = await getCRMConfigs(adhesion.campaign.organizationId || "")

  const results: CRMSyncResult[] = []

  for (const config of configs) {
    if (!config.active) continue
    if (!config.syncEvents.includes(event)) continue

    let result: CRMSyncResult

    switch (config.provider) {
      case "salesforce": {
        const adapter = new SalesforceAdapter(config)
        await adapter.upsertContact(adhesion)
        result = await adapter.createDonation(adhesion)
        break
      }
      case "hubspot": {
        const adapter = new HubSpotAdapter(config)
        await adapter.upsertContact(adhesion)
        result = await adapter.createDeal(adhesion)
        break
      }
      default:
        result = {
          success: false,
          provider: config.provider,
          operation: "create",
          error: "Provider not supported",
          timestamp: new Date(),
        }
    }

    results.push(result)

    // Log la sync
    await prisma.auditLog.create({
      data: {
        action: `crm.sync.${event}`,
        resource: "adhesion",
        resourceId: adhesionId,
        details: JSON.stringify(result),
        status: result.success ? "SUCCESS" : "FAILURE",
        errorMessage: result.error,
      },
    })
  }

  return results
}

/**
 * Récupérer les configurations CRM fournies par l'environnement de déploiement.
 * Les identifiants d'accès restent hors de la base de données applicative.
 */
async function getCRMConfigs(organizationId: string): Promise<CRMConfig[]> {
  const rawConfigs = process.env.CRM_CONFIGS_JSON
  if (!rawConfigs) {
    return []
  }

  let parsedConfigs: unknown
  try {
    parsedConfigs = JSON.parse(rawConfigs)
  } catch {
    throw new Error("CRM_CONFIGS_JSON must contain valid JSON")
  }

  const result = crmConfigsSchema.safeParse(parsedConfigs)
  if (!result.success) {
    throw new Error("CRM_CONFIGS_JSON has an invalid configuration")
  }

  return result.data.filter((config) => config.organizationId === organizationId)
}

// ─── HELPERS ────────────────────────────────────────────────────────────────

function mapStatus(status: string): string {
  const map: Record<string, string> = {
    PENDING: "En attente",
    VALIDATED: "Validé",
    REJECTED: "Rejeté",
    CANCELLED: "Annulé",
  }
  return map[status] || status
}

// ─── DEFAULT FIELD MAPPINGS ─────────────────────────────────────────────────

export const DEFAULT_SALESFORCE_MAPPING: CRMFieldMapping = {
  contact: {
    firstName: "FirstName",
    lastName: "LastName",
    email: "Email",
    phone: "Phone",
    address: "MailingStreet",
    birthDate: "Birthdate",
  },
  donation: {
    amount: "Amount",
    frequency: "Recurring_Frequency__c",
    startDate: "CloseDate",
    status: "StageName",
    source: "LeadSource",
    campaignRef: "Campaign_Reference__c",
    recruiterRef: "Recruiter_Reference__c",
  },
  custom: {},
}

export const DEFAULT_HUBSPOT_MAPPING: CRMFieldMapping = {
  contact: {
    firstName: "firstname",
    lastName: "lastname",
    email: "email",
    phone: "phone",
    address: "address",
    birthDate: "date_of_birth",
  },
  donation: {
    amount: "amount",
    frequency: "recurring_frequency",
    startDate: "closedate",
    status: "dealstage",
    source: "hs_analytics_source",
    campaignRef: "campaign_reference",
    recruiterRef: "recruiter_reference",
  },
  custom: {},
}
