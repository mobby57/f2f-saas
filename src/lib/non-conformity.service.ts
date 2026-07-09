/**
 * Non-Conformity Management Service
 * 
 * Référence : Livre Blanc §7 — Audit et non-conformités
 * 
 * 4 niveaux de sévérité :
 * - MINOR : formulaire incomplet, retard saisie <48h → SLA 7j
 * - MAJOR : taux rejet >15%, plainte donateur, retard >72h → SLA 3j
 * - SEVERE : faux IBAN récurrent, plainte ONG, refus audit → SLA 24h
 * - CRITICAL : fraude, violation RGPD, harcèlement → Immédiat (suspension)
 * 
 * Escalade automatique si SLA non respecté.
 * Impact certification si >3 mineures/mois ou >1 grave/trimestre.
 */

import { prisma } from "./prisma"
import { NetworkNotifications } from "./notifications.service"

export type SeverityLevel = "MINOR" | "MAJOR" | "SEVERE" | "CRITICAL"

export type NCStatus =
  | "OPEN"         // Ouverte, en attente de traitement
  | "ACKNOWLEDGED" // Le partenaire a pris connaissance
  | "IN_PROGRESS"  // Correction en cours
  | "RESOLVED"     // Corrigée par le partenaire
  | "VERIFIED"     // Vérifiée par MS Conseil
  | "CLOSED"       // Fermée
  | "ESCALATED"    // Escaladée au niveau supérieur

export interface NonConformity {
  id: string
  organizationId: string
  severity: SeverityLevel
  status: NCStatus
  title: string
  description: string
  category: string
  detectedAt: Date
  slaDeadline: Date
  resolvedAt?: Date
  escalatedAt?: Date
  escalatedTo?: SeverityLevel
  impactCertification: boolean
}

export interface NCCreateInput {
  organizationId: string
  severity: SeverityLevel
  title: string
  description: string
  category: string // "quality", "admin", "ethics", "rgpd", "terrain"
  detectedBy?: string // "auto" | "audit" | "complaint" | "admin"
}

// SLA par sévérité (en heures)
const SLA_HOURS: Record<SeverityLevel, number> = {
  MINOR: 168,    // 7 jours
  MAJOR: 72,     // 3 jours
  SEVERE: 24,    // 24h
  CRITICAL: 1,   // Immédiat (1h)
}

// Escalade automatique
const ESCALATION_MAP: Record<SeverityLevel, SeverityLevel | null> = {
  MINOR: "MAJOR",
  MAJOR: "SEVERE",
  SEVERE: "CRITICAL",
  CRITICAL: null, // Pas d'escalade au-delà
}

/**
 * Créer une non-conformité
 */
export async function createNonConformity(input: NCCreateInput): Promise<string> {
  const slaDeadline = new Date(Date.now() + SLA_HOURS[input.severity] * 60 * 60 * 1000)

  const nc = await prisma.auditLog.create({
    data: {
      action: `nc.created.${input.severity.toLowerCase()}`,
      resource: "non_conformity",
      organizationId: input.organizationId,
      details: JSON.stringify({
        severity: input.severity,
        status: "OPEN",
        title: input.title,
        description: input.description,
        category: input.category,
        detectedBy: input.detectedBy || "auto",
        detectedAt: new Date().toISOString(),
        slaDeadline: slaDeadline.toISOString(),
        impactCertification: input.severity === "SEVERE" || input.severity === "CRITICAL",
      }),
      status: "SUCCESS",
    },
  })

  // Notifier le partenaire
  const priorityMap: Record<SeverityLevel, "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"> = {
    MINOR: "MEDIUM",
    MAJOR: "HIGH",
    SEVERE: "HIGH",
    CRITICAL: "CRITICAL",
  }

  await NetworkNotifications.qualityAlert({
    organizationId: input.organizationId,
    organizationName: "", // Sera résolu par le service
    metric: `Non-conformité ${input.severity} : ${input.title}`,
    currentValue: 0,
    threshold: 0,
    trend: input.severity === "CRITICAL" ? "critical" : "declining",
  })

  // Si CRITICAL → suspension immédiate
  if (input.severity === "CRITICAL") {
    // Suspendre les attributions actives
    await prisma.contractAssignment.updateMany({
      where: { organizationId: input.organizationId, status: "ACTIVE" },
      data: { status: "PAUSED" },
    })

    // Notifier admin
    await prisma.auditLog.create({
      data: {
        action: "nc.suspension",
        resource: "organization",
        resourceId: input.organizationId,
        details: JSON.stringify({
          reason: input.title,
          ncId: nc.id,
          assignmentsSuspended: true,
        }),
        status: "SUCCESS",
      },
    })
  }

  return nc.id
}

/**
 * Vérifier les non-conformités en retard et escalader automatiquement
 */
export async function checkAndEscalateNCs(): Promise<{
  checked: number
  escalated: number
  details: { id: string; org: string; from: string; to: string }[]
}> {
  const now = new Date()
  const details: { id: string; org: string; from: string; to: string }[] = []

  // Récupérer toutes les NC ouvertes
  const openNCs = await prisma.auditLog.findMany({
    where: {
      action: { startsWith: "nc.created" },
      status: "SUCCESS",
    },
    orderBy: { createdAt: "desc" },
  })

  let escalated = 0

  for (const nc of openNCs) {
    let ncData: any = {}
    try { ncData = JSON.parse(nc.details || "{}") } catch { continue }

    // Ignorer les NC déjà résolues ou fermées
    if (["RESOLVED", "VERIFIED", "CLOSED", "ESCALATED"].includes(ncData.status)) continue

    // Vérifier le SLA
    const slaDeadline = ncData.slaDeadline ? new Date(ncData.slaDeadline) : null
    if (!slaDeadline || now <= slaDeadline) continue

    // SLA dépassé → escalader
    const currentSeverity = ncData.severity as SeverityLevel
    const newSeverity = ESCALATION_MAP[currentSeverity]

    if (!newSeverity) continue // Déjà CRITICAL, pas d'escalade

    // Mettre à jour
    ncData.status = "ESCALATED"
    ncData.escalatedAt = now.toISOString()
    ncData.escalatedTo = newSeverity
    ncData.previousSeverity = currentSeverity
    ncData.severity = newSeverity
    ncData.slaDeadline = new Date(now.getTime() + SLA_HOURS[newSeverity] * 60 * 60 * 1000).toISOString()

    await prisma.auditLog.update({
      where: { id: nc.id },
      data: { details: JSON.stringify(ncData) },
    })

    // Créer un nouveau log d'escalade
    await prisma.auditLog.create({
      data: {
        action: `nc.escalated.${currentSeverity.toLowerCase()}_to_${newSeverity.toLowerCase()}`,
        resource: "non_conformity",
        resourceId: nc.id,
        organizationId: nc.organizationId,
        details: JSON.stringify({
          from: currentSeverity,
          to: newSeverity,
          reason: "SLA non respecté",
          title: ncData.title,
        }),
        status: "SUCCESS",
      },
    })

    // Notifier
    if (nc.organizationId) {
      await NetworkNotifications.qualityAlert({
        organizationId: nc.organizationId,
        organizationName: "",
        metric: `⚠️ Escalade : ${ncData.title} (${currentSeverity} → ${newSeverity})`,
        currentValue: 0,
        threshold: 0,
        trend: "critical",
      })
    }

    // Si escalade vers CRITICAL → suspendre
    if (newSeverity === "CRITICAL" && nc.organizationId) {
      await prisma.contractAssignment.updateMany({
        where: { organizationId: nc.organizationId, status: "ACTIVE" },
        data: { status: "PAUSED" },
      })
    }

    details.push({
      id: nc.id,
      org: nc.organizationId || "unknown",
      from: currentSeverity,
      to: newSeverity,
    })
    escalated++
  }

  return { checked: openNCs.length, escalated, details }
}

/**
 * Détecter automatiquement les non-conformités à partir des données
 */
export async function autoDetectNonConformities(): Promise<number> {
  let created = 0

  const organizations = await prisma.organization.findMany({
    where: { contractAssignments: { some: { status: "ACTIVE" } } },
    include: {
      campaigns: {
        include: {
          adhesions: {
            where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
            select: { id: true, status: true, createdAt: true, validatedAt: true },
          },
        },
      },
    },
  })

  for (const org of organizations) {
    const recentAdhesions = org.campaigns.flatMap((c) => c.adhesions)
    if (recentAdhesions.length < 5) continue

    // --- Détection : taux de rejet > 15% ---
    const rejected = recentAdhesions.filter((a) => a.status === "REJECTED").length
    const rejectRate = rejected / recentAdhesions.length
    if (rejectRate > 0.15) {
      // Vérifier qu'on n'a pas déjà créé cette NC récemment
      const existingNC = await prisma.auditLog.findFirst({
        where: {
          action: { startsWith: "nc.created" },
          organizationId: org.id,
          details: { contains: "Taux de rejet" },
          createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      })

      if (!existingNC) {
        await createNonConformity({
          organizationId: org.id,
          severity: "MAJOR",
          title: `Taux de rejet élevé (${(rejectRate * 100).toFixed(0)}%)`,
          description: `${rejected}/${recentAdhesions.length} adhésions rejetées ce mois (seuil : 15%)`,
          category: "quality",
          detectedBy: "auto",
        })
        created++
      }
    }

    // --- Détection : saisie tardive > 48h pour > 30% des adhésions ---
    const withValidation = recentAdhesions.filter((a) => a.validatedAt)
    const lateEntries = withValidation.filter((a) => {
      if (!a.validatedAt) return false
      return a.validatedAt.getTime() - a.createdAt.getTime() > 48 * 60 * 60 * 1000
    })
    const lateRate = withValidation.length > 0 ? lateEntries.length / withValidation.length : 0

    if (lateRate > 0.30) {
      const existingNC = await prisma.auditLog.findFirst({
        where: {
          action: { startsWith: "nc.created" },
          organizationId: org.id,
          details: { contains: "Saisie tardive" },
          createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      })

      if (!existingNC) {
        await createNonConformity({
          organizationId: org.id,
          severity: "MINOR",
          title: `Saisie tardive récurrente (${(lateRate * 100).toFixed(0)}% > 48h)`,
          description: `${lateEntries.length}/${withValidation.length} adhésions saisies avec plus de 48h de retard`,
          category: "admin",
          detectedBy: "auto",
        })
        created++
      }
    }
  }

  return created
}
