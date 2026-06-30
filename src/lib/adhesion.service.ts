import { prisma } from "./prisma"

// IBAN validation utility (inline until billing module is created)
function validateIBAN(iban: string): { valid: boolean; formatted: string; error?: string } {
  const cleaned = iban.replace(/\s/g, "").toUpperCase()
  if (cleaned.length < 15 || cleaned.length > 34) {
    return { valid: false, formatted: cleaned, error: "Longueur IBAN invalide" }
  }
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(cleaned)) {
    return { valid: false, formatted: cleaned, error: "Format IBAN invalide" }
  }
  return { valid: true, formatted: cleaned }
}

// ─── TYPES ──────────────────────────────────────────────────────────────────

export interface CreateAdhesionInput {
  campaignId: string
  recruiterId: string
  donorFirstName: string
  donorLastName: string
  donorEmail: string
  donorPhone?: string
  donorAddress?: string
  iban: string
  monthlyAmount: number
  signatureUrl?: string
}

export interface AdhesionResult {
  success: boolean
  adhesionId?: string
  error?: string
  ibanError?: string
}

// ─── SERVICE ────────────────────────────────────────────────────────────────

/**
 * Crée une adhésion avec validation automatique.
 * C'est le workflow principal terrain :
 * Formulaire → validation IBAN → création → statut VALIDATED → revenue 260€
 */
export async function createAdhesion(input: CreateAdhesionInput): Promise<AdhesionResult> {
  // 1. Validation IBAN
  const ibanResult = validateIBAN(input.iban)
  if (!ibanResult.valid) {
    return { success: false, error: "IBAN invalide", ibanError: ibanResult.error }
  }

  // 2. Validation basique
  if (!input.donorFirstName || !input.donorLastName || !input.donorEmail) {
    return { success: false, error: "Informations donateur incomplètes" }
  }

  if (input.monthlyAmount < 1) {
    return { success: false, error: "Montant mensuel invalide" }
  }

  // 3. Vérifier que la campagne existe et est active
  const campaign = await prisma.campaign.findUnique({
    where: { id: input.campaignId },
  })

  if (!campaign || campaign.status !== "ACTIVE") {
    return { success: false, error: "Campagne inactive ou inexistante" }
  }

  // 4. Créer l'adhésion — directement VALIDATED (workflow simplifié terrain)
  const adhesion = await prisma.adhesion.create({
    data: {
      campaignId: input.campaignId,
      recruiterId: input.recruiterId,
      donorFirstName: input.donorFirstName,
      donorLastName: input.donorLastName,
      donorEmail: input.donorEmail,
      donorPhone: input.donorPhone,
      donorAddress: input.donorAddress,
      iban: ibanResult.formatted,
      ibanValid: true,
      monthlyAmount: input.monthlyAmount,
      signatureUrl: input.signatureUrl,
      status: "VALIDATED",
      validatedAt: new Date(),
    },
  })

  return { success: true, adhesionId: adhesion.id }
}

/**
 * Annule une adhésion (attrition)
 */
export async function cancelAdhesion(adhesionId: string, reason: string) {
  return prisma.adhesion.update({
    where: { id: adhesionId },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
      cancellationReason: reason,
    },
  })
}

/**
 * Récupère les stats d'un recruteur pour la journée
 */
export async function getRecruiterDayStats(recruiterId: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const [validated, rejected, pending] = await Promise.all([
    prisma.adhesion.count({
      where: {
        recruiterId,
        status: "VALIDATED",
        createdAt: { gte: today, lt: tomorrow },
      },
    }),
    prisma.adhesion.count({
      where: {
        recruiterId,
        status: "REJECTED",
        createdAt: { gte: today, lt: tomorrow },
      },
    }),
    prisma.adhesion.count({
      where: {
        recruiterId,
        status: "PENDING",
        createdAt: { gte: today, lt: tomorrow },
      },
    }),
  ])

  return {
    validated,
    rejected,
    pending,
    total: validated + rejected + pending,
    conversionRate: validated + rejected > 0 ? validated / (validated + rejected) : 0,
  }
}

/**
 * Récupère les adhésions d'une campagne avec filtres
 */
export async function getCampaignAdhesions(
  campaignId: string,
  options: { status?: "PENDING" | "VALIDATED" | "REJECTED" | "CANCELLED"; limit?: number } = {}
) {
  return prisma.adhesion.findMany({
    where: {
      campaignId,
      ...(options.status && { status: options.status }),
    },
    include: { recruiter: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
    take: options.limit ?? 100,
  })
}
