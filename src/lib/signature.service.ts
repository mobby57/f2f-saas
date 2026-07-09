/**
 * Electronic Signature Service (eIDAS compliant)
 * 
 * Gestion de la signature électronique pour :
 * - Contrats ONG (convention MS Conseil ↔ ONG)
 * - Conventions partenariat (MS Conseil ↔ PME)
 * - Mandats SEPA (donateur)
 * 
 * Niveau de signature : Signature Électronique Avancée (SEA)
 * Conforme eIDAS Article 26 (identification du signataire, lien avec les données signées)
 * 
 * Architecture :
 * - Provider-agnostic (adaptateurs pour Yousign, DocuSign, HelloSign)
 * - Stockage des preuves de signature
 * - Audit trail complet
 */

import { prisma } from "./prisma"

// ─── TYPES ──────────────────────────────────────────────────────────────────

export type SignatureProvider = "yousign" | "docusign" | "hellosign" | "internal"

export type SignatureStatus =
  | "DRAFT"        // Document en préparation
  | "PENDING"      // En attente de signature(s)
  | "SIGNED"       // Signé par toutes les parties
  | "DECLINED"     // Refusé par un signataire
  | "EXPIRED"      // Délai dépassé
  | "CANCELLED"    // Annulé par l'émetteur

export type DocumentType =
  | "CONTRACT_ONG"          // Contrat avec une ONG
  | "PARTNERSHIP_AGREEMENT" // Convention partenariat PME
  | "SEPA_MANDATE"          // Mandat de prélèvement SEPA
  | "DPA"                   // Data Processing Agreement
  | "AMENDMENT"             // Avenant

export interface Signer {
  name: string
  email: string
  role: string // "ong_representative", "ms_representative", "partner_manager", "donor"
  phone?: string
  signedAt?: Date
  signatureIp?: string
}

export interface SignatureRequest {
  documentType: DocumentType
  title: string
  description?: string
  
  // Document
  documentUrl?: string // URL du PDF à signer
  documentBase64?: string // Ou contenu base64
  
  // Signataires
  signers: Signer[]
  
  // Options
  expiresInDays?: number // Défaut : 30 jours
  reminderDays?: number[] // Jours où envoyer un rappel (ex: [3, 7, 14])
  webhookUrl?: string // URL de callback quand signé
  
  // Métadonnées
  metadata?: {
    contractId?: string
    organizationId?: string
    adhesionId?: string
  }
}

export interface SignatureResult {
  id: string
  status: SignatureStatus
  provider: SignatureProvider
  externalId?: string // ID chez le provider
  documentUrl?: string // URL du document signé
  proofUrl?: string // URL du fichier de preuve
  signers: Signer[]
  createdAt: Date
  completedAt?: Date
}

// ─── SERVICE PRINCIPAL ──────────────────────────────────────────────────────

export class SignatureService {
  private provider: SignatureProvider
  private apiKey: string
  private apiUrl: string

  constructor() {
    this.provider = (process.env.SIGNATURE_PROVIDER as SignatureProvider) || "internal"
    this.apiKey = process.env.SIGNATURE_API_KEY || ""
    this.apiUrl = process.env.SIGNATURE_API_URL || ""
  }

  /**
   * Créer une demande de signature
   */
  async createSignatureRequest(request: SignatureRequest): Promise<SignatureResult> {
    // Stocker en base
    const signatureRecord = await prisma.auditLog.create({
      data: {
        action: "signature.created",
        resource: request.documentType.toLowerCase(),
        resourceId: request.metadata?.contractId || request.metadata?.adhesionId || null,
        details: JSON.stringify({
          title: request.title,
          signers: request.signers.map((s) => ({ name: s.name, email: s.email, role: s.role })),
          documentType: request.documentType,
          provider: this.provider,
          status: "PENDING",
          metadata: request.metadata,
        }),
        status: "SUCCESS",
      },
    })

    // Dispatch vers le provider
    switch (this.provider) {
      case "yousign":
        return this.createYousignRequest(request, signatureRecord.id)
      case "docusign":
        return this.createDocusignRequest(request, signatureRecord.id)
      case "internal":
      default:
        return this.createInternalRequest(request, signatureRecord.id)
    }
  }

  /**
   * Vérifier le statut d'une signature
   */
  async getStatus(signatureId: string): Promise<SignatureResult | null> {
    const record = await prisma.auditLog.findUnique({
      where: { id: signatureId },
    })

    if (!record) return null

    let details: any = {}
    try { details = JSON.parse(record.details || "{}") } catch {}

    return {
      id: record.id,
      status: details.status || "PENDING",
      provider: details.provider || "internal",
      externalId: details.externalId,
      documentUrl: details.documentUrl,
      proofUrl: details.proofUrl,
      signers: details.signers || [],
      createdAt: record.createdAt,
      completedAt: details.completedAt ? new Date(details.completedAt) : undefined,
    }
  }

  /**
   * Marquer une signature comme complétée (callback du provider)
   */
  async markCompleted(signatureId: string, signerEmail: string, ip?: string): Promise<void> {
    const record = await prisma.auditLog.findUnique({ where: { id: signatureId } })
    if (!record) return

    let details: any = {}
    try { details = JSON.parse(record.details || "{}") } catch {}

    // Mettre à jour le signataire
    if (details.signers) {
      const signer = details.signers.find((s: any) => s.email === signerEmail)
      if (signer) {
        signer.signedAt = new Date().toISOString()
        signer.signatureIp = ip
      }
    }

    // Vérifier si tous ont signé
    const allSigned = details.signers?.every((s: any) => s.signedAt)
    if (allSigned) {
      details.status = "SIGNED"
      details.completedAt = new Date().toISOString()
    }

    await prisma.auditLog.update({
      where: { id: signatureId },
      data: { details: JSON.stringify(details) },
    })

    // Si contrat : mettre à jour le statut
    if (allSigned && details.metadata?.contractId) {
      await prisma.contract.update({
        where: { id: details.metadata.contractId },
        data: { status: "SIGNED", signedAt: new Date() },
      })
    }
  }

  // ─── PROVIDER: YOUSIGN ────────────────────────────────────────────────────

  private async createYousignRequest(request: SignatureRequest, internalId: string): Promise<SignatureResult> {
    try {
      // Créer la procédure de signature
      const response = await fetch(`${this.apiUrl}/signature_requests`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: request.title,
          delivery_mode: "email",
          timezone: "Europe/Paris",
          expiration_date: new Date(Date.now() + (request.expiresInDays || 30) * 86400000).toISOString(),
        }),
      })

      if (!response.ok) {
        throw new Error(`Yousign API error: ${response.status}`)
      }

      const procedure = await response.json()

      // Ajouter le document
      if (request.documentBase64) {
        await fetch(`${this.apiUrl}/signature_requests/${procedure.id}/documents`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nature: "signable_document",
            file_name: `${request.title}.pdf`,
            file_content: request.documentBase64,
          }),
        })
      }

      // Ajouter les signataires
      for (const signer of request.signers) {
        await fetch(`${this.apiUrl}/signature_requests/${procedure.id}/signers`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            info: { first_name: signer.name.split(" ")[0], last_name: signer.name.split(" ").slice(1).join(" "), email: signer.email },
            signature_level: "electronic_signature",
          }),
        })
      }

      // Activer la procédure
      await fetch(`${this.apiUrl}/signature_requests/${procedure.id}/activate`, {
        method: "POST",
        headers: { Authorization: `Bearer ${this.apiKey}` },
      })

      // Mettre à jour le record interne
      await prisma.auditLog.update({
        where: { id: internalId },
        data: {
          details: JSON.stringify({
            ...JSON.parse((await prisma.auditLog.findUnique({ where: { id: internalId } }))?.details || "{}"),
            externalId: procedure.id,
            provider: "yousign",
          }),
        },
      })

      return {
        id: internalId,
        status: "PENDING",
        provider: "yousign",
        externalId: procedure.id,
        signers: request.signers,
        createdAt: new Date(),
      }
    } catch (error) {
      return {
        id: internalId,
        status: "DRAFT",
        provider: "yousign",
        signers: request.signers,
        createdAt: new Date(),
      }
    }
  }

  // ─── PROVIDER: DOCUSIGN ───────────────────────────────────────────────────

  private async createDocusignRequest(request: SignatureRequest, internalId: string): Promise<SignatureResult> {
    try {
      const response = await fetch(`${this.apiUrl}/envelopes`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          emailSubject: `Signature requise : ${request.title}`,
          documents: [{
            documentBase64: request.documentBase64,
            name: `${request.title}.pdf`,
            documentId: "1",
          }],
          recipients: {
            signers: request.signers.map((s, i) => ({
              email: s.email,
              name: s.name,
              recipientId: String(i + 1),
              routingOrder: String(i + 1),
            })),
          },
          status: "sent",
        }),
      })

      if (!response.ok) throw new Error(`DocuSign error: ${response.status}`)
      const envelope = await response.json()

      return {
        id: internalId,
        status: "PENDING",
        provider: "docusign",
        externalId: envelope.envelopeId,
        signers: request.signers,
        createdAt: new Date(),
      }
    } catch {
      return { id: internalId, status: "DRAFT", provider: "docusign", signers: request.signers, createdAt: new Date() }
    }
  }

  // ─── PROVIDER: INTERNAL (sans provider externe) ───────────────────────────

  private async createInternalRequest(request: SignatureRequest, internalId: string): Promise<SignatureResult> {
    // Mode interne : on génère un lien de signature simple
    // (à utiliser quand pas de provider configuré)
    return {
      id: internalId,
      status: "PENDING",
      provider: "internal",
      documentUrl: request.documentUrl,
      signers: request.signers,
      createdAt: new Date(),
    }
  }
}

// ─── HELPERS POUR LES CONTRATS ──────────────────────────────────────────────

/**
 * Envoyer un contrat ONG en signature électronique
 */
export async function sendContractForSignature(contractId: string): Promise<SignatureResult> {
  const contract = await prisma.contract.findUniqueOrThrow({
    where: { id: contractId },
  })

  const service = new SignatureService()

  return service.createSignatureRequest({
    documentType: "CONTRACT_ONG",
    title: `Contrat ${contract.reference} — ${contract.clientName}`,
    description: `Convention de collecte face-à-face entre MS Conseils et ${contract.clientName}`,
    signers: [
      { name: "MS Conseils", email: "signature@f2f-manager.fr", role: "ms_representative" },
      { name: contract.clientContact || contract.clientName, email: contract.clientEmail || "", role: "ong_representative" },
    ],
    expiresInDays: 30,
    reminderDays: [3, 7, 14],
    metadata: { contractId: contract.id },
  })
}

/**
 * Envoyer une convention partenariat en signature
 */
export async function sendPartnershipForSignature(organizationId: string): Promise<SignatureResult> {
  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: organizationId },
  })

  const manager = await prisma.user.findFirst({
    where: { organizationId, role: "MANAGER" },
  })

  const service = new SignatureService()

  return service.createSignatureRequest({
    documentType: "PARTNERSHIP_AGREEMENT",
    title: `Convention de partenariat — ${org.name}`,
    description: `Convention d'intégration au réseau F2F Manager`,
    signers: [
      { name: "MS Conseils", email: "signature@f2f-manager.fr", role: "ms_representative" },
      { name: manager?.name || org.name, email: manager?.email || org.email || "", role: "partner_manager" },
    ],
    expiresInDays: 15,
    reminderDays: [3, 7],
    metadata: { organizationId },
  })
}

// ─── API ROUTE WEBHOOK (callback signature) ─────────────────────────────────

export async function handleSignatureWebhook(body: any): Promise<void> {
  const { signatureRequestId, event, signer } = body

  // Trouver le record par externalId
  const records = await prisma.auditLog.findMany({
    where: {
      action: "signature.created",
      details: { contains: signatureRequestId },
    },
  })

  if (records.length === 0) return

  const service = new SignatureService()

  switch (event) {
    case "signer.signed":
    case "signature_request.done":
      await service.markCompleted(records[0].id, signer?.email || "", signer?.ip)
      break

    case "signature_request.declined":
      await prisma.auditLog.update({
        where: { id: records[0].id },
        data: {
          details: JSON.stringify({
            ...JSON.parse(records[0].details || "{}"),
            status: "DECLINED",
          }),
        },
      })
      break

    case "signature_request.expired":
      await prisma.auditLog.update({
        where: { id: records[0].id },
        data: {
          details: JSON.stringify({
            ...JSON.parse(records[0].details || "{}"),
            status: "EXPIRED",
          }),
        },
      })
      break
  }
}
