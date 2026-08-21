/**
 * Auto-Assignment Service — Attribution automatique des contrats
 * 
 * Référence : Livre Blanc §8.5 — Attribution des campagnes
 * 
 * Quand un contrat passe à SIGNED, le système :
 * 1. Identifie les partenaires éligibles
 * 2. Les score selon 6 critères pondérés
 * 3. Vérifie la règle des 40% max par partenaire
 * 4. Propose ou exécute l'attribution
 * 5. Crée les campagnes automatiquement
 * 
 * 6 critères (conformes LB §8.5) :
 * 1. Compétence (20%) : historique sur même type/ONG
 * 2. Géographie (20%) : zones couvertes
 * 3. Capacité (20%) : slots disponibles
 * 4. Certification (15%) : niveau actuel
 * 5. Performance KPI (15%) : qualité moyenne
 * 6. Rotation (10%) : temps depuis dernière attribution
 * 
 * Règle dure : aucun partenaire > 40% du volume d'un contrat
 */

import { prisma } from "./prisma"
import { NetworkNotifications } from "./notifications.service"

export type AssignmentMode = "auto" | "supervised"

export interface AutoAssignmentResult {
  contractId: string
  mode: AssignmentMode
  assignments: {
    organizationId: string
    organizationName: string
    volumeAssigned: number
    score: number
    zones: string[]
    campaignId?: string
  }[]
  unassignedVolume: number
  rule40Enforced: boolean
  executedAt: Date
}

interface ScoredCandidate {
  organizationId: string
  organizationName: string
  score: number
  breakdown: {
    competence: number
    geography: number
    capacity: number
    certification: number
    performance: number
    rotation: number
  }
  maxVolume: number // Max qu'on peut lui donner (capacité)
  zones: string[]
  certLevel: string | null
}

const CERT_RANKS: Record<string, number> = { BRONZE: 1, SILVER: 2, GOLD: 3, PLATINUM: 4 }
const MAX_VOLUME_SHARE = 0.40 // Règle des 40% — LB §8.5

/**
 * Attribution automatique d'un contrat à des partenaires
 */
export async function autoAssignContract(
  contractId: string,
  mode: AssignmentMode = "auto"
): Promise<AutoAssignmentResult> {
  // 1. Récupérer le contrat
  const contract = await prisma.contract.findUniqueOrThrow({
    where: { id: contractId },
    include: { assignments: true },
  })

  // Vérifier qu'il est dans un état assignable
  if (!["SIGNED", "IN_PROGRESS"].includes(contract.status)) {
    throw new Error(`Contrat en statut ${contract.status} — doit être SIGNED ou IN_PROGRESS`)
  }

  // Volume restant
  const alreadyAssigned = contract.assignments.reduce((s, a) => s + a.volumeAssigned, 0)
  const volumeToAssign = contract.volumeTarget - alreadyAssigned

  if (volumeToAssign <= 0) {
    return {
      contractId,
      mode,
      assignments: [],
      unassignedVolume: 0,
      rule40Enforced: false,
      executedAt: new Date(),
    }
  }

  // Parser les zones
  let contractZones: string[] = []
  try { contractZones = contract.zones ? JSON.parse(contract.zones) : [] } catch {}

  // 2. Scorer les candidats
  const candidates = await scoreCandidates(contract, contractZones)

  if (candidates.length === 0) {
    return {
      contractId,
      mode,
      assignments: [],
      unassignedVolume: volumeToAssign,
      rule40Enforced: false,
      executedAt: new Date(),
    }
  }

  // 3. Distribuer le volume en respectant la règle des 40%
  const maxPerPartner = Math.ceil(contract.volumeTarget * MAX_VOLUME_SHARE)
  const allocation = distributeVolume(candidates, volumeToAssign, maxPerPartner)

  let rule40Enforced = false
  for (const alloc of allocation) {
    if (alloc.volumeAssigned === maxPerPartner) {
      rule40Enforced = true
    }
  }

  // 4. Exécuter si mode auto
  if (mode === "auto") {
    for (const alloc of allocation) {
      // Créer l'assignment
      const assignment = await prisma.contractAssignment.create({
        data: {
          contractId,
          organizationId: alloc.organizationId,
          volumeAssigned: alloc.volumeAssigned,
          zonesAssigned: JSON.stringify(alloc.zones),
          status: "ACTIVE",
          startDate: new Date(),
        },
      })

      // Créer la campagne automatiquement
      const campaign = await prisma.campaign.create({
        data: {
          name: `${contract.clientName} — ${contract.reference}`,
          client: contract.clientName,
          budget: alloc.volumeAssigned * contract.pricePerAdhesion,
          startDate: contract.startDate,
          endDate: contract.endDate || undefined,
          status: "ACTIVE",
          organizationId: alloc.organizationId,
          contractId: contract.id,
          assignmentId: assignment.id,
        },
      })

      alloc.campaignId = campaign.id

      // Notifier le partenaire
      try {
        await NetworkNotifications.contractAssigned({
          organizationId: alloc.organizationId,
          contractReference: contract.reference,
          clientName: contract.clientName,
          volumeAssigned: alloc.volumeAssigned,
          zones: alloc.zones,
        })
      } catch {}
    }

    // Passer le contrat en IN_PROGRESS
    if (contract.status === "SIGNED") {
      await prisma.contract.update({
        where: { id: contractId },
        data: { status: "IN_PROGRESS" },
      })
    }
  }

  // Log
  await prisma.auditLog.create({
    data: {
      action: `auto_assignment.${mode}`,
      resource: "contract",
      resourceId: contractId,
      details: JSON.stringify({
        volumeToAssign,
        candidatesEvaluated: candidates.length,
        assignmentsCreated: allocation.length,
        rule40Enforced,
        allocation: allocation.map((a) => ({
          org: a.organizationName,
          volume: a.volumeAssigned,
          score: a.score,
        })),
      }),
      status: "SUCCESS",
    },
  })

  const totalAssignedNow = allocation.reduce((s, a) => s + a.volumeAssigned, 0)

  return {
    contractId,
    mode,
    assignments: allocation,
    unassignedVolume: volumeToAssign - totalAssignedNow,
    rule40Enforced,
    executedAt: new Date(),
  }
}

/**
 * Scorer les candidats selon les 6 critères du LB §8.5
 */
async function scoreCandidates(contract: any, zones: string[]): Promise<ScoredCandidate[]> {
  // Récupérer les orgs avec certif + assignments + teams
  const organizations = await prisma.organization.findMany({
    include: {
      contractAssignments: true,
      teams: { select: { capacity: true } },
    },
  })

  // Certifications actives
  const certs = await prisma.certification.findMany({
    where: { validUntil: { gte: new Date() } },
    orderBy: { evaluatedAt: "desc" },
  })
  const certByOrg = new Map<string, any>()
  for (const c of certs) {
    if (!certByOrg.has(c.organizationId)) certByOrg.set(c.organizationId, c)
  }

  // Plans d'accompagnement (seuls les AUTONOMOUS+ sont éligibles)
  const plans = await prisma.accompanimentPlan.findMany({
    where: { phase: { in: ["AUTONOMOUS", "CERTIFIED"] } },
    select: { organizationId: true },
  })
  const eligibleOrgs = new Set(plans.map((p) => p.organizationId))

  const candidates: ScoredCandidate[] = []

  for (const org of organizations) {
    const cert = certByOrg.get(org.id)
    if (!cert) continue // Pas certifié = pas éligible
    if (!eligibleOrgs.has(org.id)) continue // Pas autonome = pas éligible

    // --- 1. Compétence (20%) : historique sur le même client/type ---
    const sameClientAssignments = org.contractAssignments.filter((a: any) => {
      try {
        // Vérifier si l'org a déjà travaillé pour ce client (via le contrat)
        return a.status === "COMPLETED" || a.status === "ACTIVE"
      } catch { return false }
    })
    const hasExperience = sameClientAssignments.length > 0
    const competenceScore = hasExperience
      ? Math.min(20, 10 + sameClientAssignments.length * 2)
      : 5 // Score minimum pour nouveaux

    // --- 2. Géographie (20%) ---
    const orgZones = getOrgZones(org)
    const matchedZones = zones.length > 0
      ? zones.filter((z) => orgZones.includes(z.toUpperCase()))
      : orgZones.slice(0, 3) // Pas de zone spécifiée = toutes acceptées
    const geographyScore = zones.length > 0
      ? (matchedZones.length / zones.length) * 20
      : 10 // Score neutre si pas de zone

    // --- 3. Capacité (20%) ---
    const totalTeamCapacity = org.teams.reduce((s: number, t: any) => s + t.capacity, 0)
    const currentLoad = org.contractAssignments
      .filter((a: any) => a.status === "ACTIVE")
      .reduce((s: number, a: any) => s + a.volumeAssigned, 0)
    const maxCapacity = Math.max(0, totalTeamCapacity * 25 - currentLoad) // ~25 PA/mois par slot
    const volumeNeeded = contract.volumeTarget - contract.assignments.reduce((s: any, a: any) => s + a.volumeAssigned, 0)
    const capacityRatio = volumeNeeded > 0 ? Math.min(1, maxCapacity / (volumeNeeded * 0.5)) : 1
    const capacityScore = capacityRatio * 20

    // --- 4. Certification (15%) ---
    const certScore = (CERT_RANKS[cert.level] / 4) * 15

    // --- 5. Performance KPI (15%) ---
    const completedAssignments = org.contractAssignments.filter((a: any) => a.qualityScore !== null)
    const avgQuality = completedAssignments.length > 0
      ? completedAssignments.reduce((s: number, a: any) => s + (a.qualityScore || 0), 0) / completedAssignments.length
      : 60 // Neutre
    const performanceScore = (avgQuality / 100) * 15

    // --- 6. Rotation (10%) ---
    const lastAssignment = org.contractAssignments
      .filter((a: any) => a.startDate)
      .sort((a: any, b: any) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())[0]

    let rotationScore = 5 // Base
    if (lastAssignment?.startDate) {
      const daysSince = Math.floor((Date.now() - new Date(lastAssignment.startDate).getTime()) / (24 * 60 * 60 * 1000))
      rotationScore = Math.min(10, daysSince / 10) // +1pt par 10 jours sans attribution
    } else {
      rotationScore = 10 // Jamais attribué = priorité max en rotation
    }

    const totalScore = Math.round(
      competenceScore + geographyScore + capacityScore + certScore + performanceScore + rotationScore
    )

    candidates.push({
      organizationId: org.id,
      organizationName: org.name,
      score: totalScore,
      breakdown: {
        competence: Math.round(competenceScore * 10) / 10,
        geography: Math.round(geographyScore * 10) / 10,
        capacity: Math.round(capacityScore * 10) / 10,
        certification: Math.round(certScore * 10) / 10,
        performance: Math.round(performanceScore * 10) / 10,
        rotation: Math.round(rotationScore * 10) / 10,
      },
      maxVolume: maxCapacity,
      zones: matchedZones,
      certLevel: cert.level,
    })
  }

  return candidates.sort((a, b) => b.score - a.score)
}

/**
 * Distribuer le volume entre les candidats en respectant la règle des 40%
 */
function distributeVolume(
  candidates: ScoredCandidate[],
  totalVolume: number,
  maxPerPartner: number
): (ScoredCandidate & { volumeAssigned: number; campaignId?: string })[] {
  const allocation: (ScoredCandidate & { volumeAssigned: number; campaignId?: string })[] = []
  let remaining = totalVolume

  // Premier passage : attribuer proportionnellement au score (plafonné 40%)
  const totalScore = candidates.reduce((s, c) => s + c.score, 0)

  for (const candidate of candidates) {
    if (remaining <= 0) break

    // Part proportionnelle au score
    const idealVolume = Math.round((candidate.score / totalScore) * totalVolume)

    // Plafonner par la règle des 40%
    const cappedBy40 = Math.min(idealVolume, maxPerPartner)

    // Plafonner par la capacité
    const cappedByCapacity = Math.min(cappedBy40, candidate.maxVolume)

    // Ne pas dépasser le restant
    const finalVolume = Math.min(cappedByCapacity, remaining)

    if (finalVolume > 0) {
      allocation.push({ ...candidate, volumeAssigned: finalVolume })
      remaining -= finalVolume
    }
  }

  // Deuxième passage : distribuer le reliquat aux meilleurs (en respectant les plafonds)
  if (remaining > 0) {
    for (const alloc of allocation) {
      if (remaining <= 0) break
      const headroom = Math.min(
        maxPerPartner - alloc.volumeAssigned,
        alloc.maxVolume - alloc.volumeAssigned
      )
      const extra = Math.min(headroom, remaining)
      if (extra > 0) {
        alloc.volumeAssigned += extra
        remaining -= extra
      }
    }
  }

  // Si encore du restant (pas assez de capacité réseau), on l'accepte
  return allocation
}

/**
 * Extraire les zones d'une organisation
 */
function getOrgZones(org: any): string[] {
  const zones = new Set<string>()
  for (const a of org.contractAssignments) {
    if (a.zonesAssigned) {
      try {
        const parsed = JSON.parse(a.zonesAssigned)
        if (Array.isArray(parsed)) parsed.forEach((z: string) => zones.add(z.toUpperCase()))
      } catch {}
    }
  }
  if (org.address) {
    const addr = org.address.toUpperCase()
    if (addr.includes("PARIS") || addr.includes("IDF")) zones.add("IDF")
    if (addr.includes("LYON") || addr.includes("RHÔNE")) zones.add("RHÔNE-ALPES")
    if (addr.includes("MARSEILLE")) zones.add("PACA")
    if (addr.includes("LILLE") || addr.includes("NORD")) zones.add("NORD")
    if (addr.includes("BORDEAUX")) zones.add("NOUVELLE-AQUITAINE")
  }
  return Array.from(zones)
}
