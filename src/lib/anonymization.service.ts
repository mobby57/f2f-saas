/**
 * Data Anonymization Service — Conformité RGPD
 * 
 * Référence : 
 * - Privacy Policy §5 : données donateurs = 13 mois après dernière interaction
 * - DPA §11 : suppression sous 90 jours post-contrat
 * - CNIL recommandation : anonymisation plutôt que suppression (garder les stats)
 * 
 * Stratégie : ANONYMISATION (pas suppression)
 * → On garde les données agrégées pour le Quality Engine et les benchmarks
 * → Mais on supprime toutes les données nominatives
 * 
 * Champs anonymisés :
 * - donorFirstName → "Anonyme"
 * - donorLastName → "XXXXX"  
 * - donorEmail → hash@anonymized.local
 * - donorPhone → null
 * - donorAddress → null
 * - donorBirthDate → null
 * - iban → "ANONYMIZED"
 * 
 * Champs CONSERVÉS (pour les stats qualité) :
 * - monthlyAmount (montant, pas nominatif)
 * - status, validatedAt, cancelledAt
 * - oneMonthOk, threeMonthOk, sixMonthOk, twelveMonthOk
 * - campaignId, recruiterId (liens anonymisés aussi si besoin)
 * - createdAt
 */

import { prisma } from "./prisma"
import { createHash } from "crypto"

export interface AnonymizationResult {
  scanned: number
  anonymized: number
  alreadyAnonymized: number
  errors: number
  details: { id: string; lastInteraction: Date; monthsSinceInteraction: number }[]
}

const RETENTION_MONTHS = 13 // Durée de conservation CNIL
const ANONYMIZED_MARKER = "ANONYMIZED"

/**
 * Anonymiser les données donateurs dont la dernière interaction date de + de 13 mois.
 * 
 * "Dernière interaction" = max(createdAt, validatedAt, cancelledAt, dernière étape onboarding)
 * 
 * Mode dry_run : ne modifie rien, retourne ce qui SERAIT anonymisé
 */
export async function anonymizeStaleDonors(dryRun: boolean = false): Promise<AnonymizationResult> {
  const cutoffDate = new Date()
  cutoffDate.setMonth(cutoffDate.getMonth() - RETENTION_MONTHS)

  // Trouver les adhésions dont la dernière interaction > 13 mois
  const candidates = await prisma.adhesion.findMany({
    where: {
      // Pas déjà anonymisé
      donorEmail: { not: { endsWith: "@anonymized.local" } },
      // Statut terminal (pas en cours)
      status: { in: ["VALIDATED", "CANCELLED", "REJECTED"] },
      // Créé il y a plus de 13 mois
      createdAt: { lt: cutoffDate },
    },
    include: {
      onboarding: {
        select: { updatedAt: true },
      },
    },
  })

  const result: AnonymizationResult = {
    scanned: candidates.length,
    anonymized: 0,
    alreadyAnonymized: 0,
    errors: 0,
    details: [],
  }

  for (const adhesion of candidates) {
    // Déterminer la "dernière interaction"
    const dates = [
      adhesion.createdAt,
      adhesion.validatedAt,
      adhesion.cancelledAt,
      adhesion.onboarding?.updatedAt,
    ].filter(Boolean) as Date[]

    const lastInteraction = new Date(Math.max(...dates.map((d) => d.getTime())))
    const monthsSince = Math.floor((Date.now() - lastInteraction.getTime()) / (30 * 24 * 60 * 60 * 1000))

    // Si la dernière interaction est < 13 mois, on ne touche pas
    if (lastInteraction > cutoffDate) continue

    result.details.push({
      id: adhesion.id,
      lastInteraction,
      monthsSinceInteraction: monthsSince,
    })

    if (dryRun) {
      result.anonymized++
      continue
    }

    // Anonymiser
    try {
      const hashedEmail = createHash("sha256")
        .update(adhesion.donorEmail)
        .digest("hex")
        .slice(0, 12)

      await prisma.adhesion.update({
        where: { id: adhesion.id },
        data: {
          donorFirstName: "Anonyme",
          donorLastName: "XXXXX",
          donorEmail: `${hashedEmail}@anonymized.local`,
          donorPhone: null,
          donorAddress: null,
          donorBirthDate: null,
          donorAge: null,
          iban: ANONYMIZED_MARKER,
          ibanValid: false,
          signatureUrl: null,
          customFields: null,
        },
      })

      // Anonymiser aussi le DonorOnboarding si existe
      if (adhesion.onboarding) {
        await prisma.donorOnboarding.update({
          where: { adhesionId: adhesion.id },
          data: {
            welcomeCallNotes: null,
          },
        })
      }

      result.anonymized++
    } catch {
      result.errors++
    }
  }

  // Log l'opération
  if (!dryRun && result.anonymized > 0) {
    await prisma.auditLog.create({
      data: {
        action: "rgpd.anonymization",
        resource: "adhesion",
        details: JSON.stringify({
          scanned: result.scanned,
          anonymized: result.anonymized,
          cutoffDate: cutoffDate.toISOString(),
          retentionMonths: RETENTION_MONTHS,
        }),
        status: "SUCCESS",
      },
    })
  }

  return result
}

/**
 * Supprimer définitivement les données d'une organisation post-contrat
 * (DPA §11 : 30 jours export + 90 jours suppression)
 * 
 * Appelé manuellement par l'admin après confirmation.
 */
export async function purgeOrganizationData(organizationId: string): Promise<{
  adhesionsAnonymized: number
  usersDeleted: number
  campaignsArchived: number
}> {
  // 1. Anonymiser toutes les adhésions
  const adhesions = await prisma.adhesion.findMany({
    where: { campaign: { organizationId } },
    select: { id: true },
  })

  for (const a of adhesions) {
    await prisma.adhesion.update({
      where: { id: a.id },
      data: {
        donorFirstName: "Supprimé",
        donorLastName: "XXXXX",
        donorEmail: `purged-${a.id.slice(-8)}@deleted.local`,
        donorPhone: null,
        donorAddress: null,
        donorBirthDate: null,
        iban: "PURGED",
        customFields: null,
      },
    })
  }

  // 2. Supprimer les utilisateurs (sauf logs)
  const users = await prisma.user.findMany({
    where: { organizationId },
    select: { id: true },
  })
  await prisma.user.deleteMany({ where: { organizationId } })

  // 3. Archiver les campagnes
  await prisma.campaign.updateMany({
    where: { organizationId },
    data: { status: "COMPLETED" },
  })

  // Log
  await prisma.auditLog.create({
    data: {
      action: "rgpd.purge_organization",
      resource: "organization",
      resourceId: organizationId,
      details: JSON.stringify({
        adhesionsAnonymized: adhesions.length,
        usersDeleted: users.length,
        reason: "DPA §11 — fin de contrat + 90 jours",
      }),
      status: "SUCCESS",
    },
  })

  return {
    adhesionsAnonymized: adhesions.length,
    usersDeleted: users.length,
    campaignsArchived: await prisma.campaign.count({ where: { organizationId } }),
  }
}

/**
 * Rapport de conformité — quelles données sont au-delà de la durée de rétention
 */
export async function getRetentionComplianceReport(): Promise<{
  compliant: boolean
  totalDonors: number
  donorsOverRetention: number
  donorsAlreadyAnonymized: number
  oldestNonAnonymized: Date | null
  nextAnonymizationDue: Date
}> {
  const cutoffDate = new Date()
  cutoffDate.setMonth(cutoffDate.getMonth() - RETENTION_MONTHS)

  const [totalDonors, overRetention, alreadyAnonymized] = await Promise.all([
    prisma.adhesion.count({ where: { status: { in: ["VALIDATED", "CANCELLED", "REJECTED"] } } }),
    prisma.adhesion.count({
      where: {
        createdAt: { lt: cutoffDate },
        donorEmail: { not: { endsWith: "@anonymized.local" } },
        status: { in: ["VALIDATED", "CANCELLED", "REJECTED"] },
      },
    }),
    prisma.adhesion.count({
      where: { donorEmail: { endsWith: "@anonymized.local" } },
    }),
  ])

  const oldest = await prisma.adhesion.findFirst({
    where: {
      createdAt: { lt: cutoffDate },
      donorEmail: { not: { endsWith: "@anonymized.local" } },
      status: { in: ["VALIDATED", "CANCELLED", "REJECTED"] },
    },
    orderBy: { createdAt: "asc" },
    select: { createdAt: true },
  })

  return {
    compliant: overRetention === 0,
    totalDonors,
    donorsOverRetention: overRetention,
    donorsAlreadyAnonymized: alreadyAnonymized,
    oldestNonAnonymized: oldest?.createdAt || null,
    nextAnonymizationDue: new Date(Date.now() + 24 * 60 * 60 * 1000), // Prochain cron
  }
}
