import { prisma } from "@/lib/prisma"

export interface MatchCandidate {
  organizationId: string
  organizationName: string
  score: number // 0-100
  reasons: string[]
  certificationLevel: string | null
  availableCapacity: number
  zonesMatch: string[]
  qualityScore: number | null
  currentLoad: number // nombre d'adhésions en cours
}

export interface MatchCriteria {
  contractId: string
  zones: string[]
  volumeNeeded: number
  minCertification?: string
}

const CERT_RANKS: Record<string, number> = {
  BRONZE: 1,
  SILVER: 2,
  GOLD: 3,
  PLATINUM: 4,
}

/**
 * Algorithme de matching : trouve les meilleurs Partenaires pour un contrat donné.
 * 
 * Critères pondérés :
 * - Zone géographique (30 pts) : le partenaire couvre-t-il les zones du contrat ?
 * - Certification (25 pts) : niveau actuel du partenaire
 * - Capacité disponible (20 pts) : peut-il absorber le volume demandé ?
 * - Qualité historique (15 pts) : score moyen sur les attributions passées
 * - Fiabilité (10 pts) : ratio réalisé/attribué sur les contrats précédents
 */
export async function findBestPartners(criteria: MatchCriteria): Promise<MatchCandidate[]> {
  const { zones, volumeNeeded, minCertification } = criteria

  // 1. Récupérer toutes les organisations actives (sauf l'org admin)
  const organizations = await prisma.organization.findMany({
    include: {
      contractAssignments: {
        where: { status: { in: ["ACTIVE", "ACCEPTED", "COMPLETED"] } },
      },
      teams: {
        include: { _count: { select: { members: true } } },
      },
    },
  })

  // 2. Récupérer les certifications actives
  const certifications = await prisma.certification.findMany({
    where: { validUntil: { gte: new Date() } },
    orderBy: { evaluatedAt: "desc" },
  })

  const certByOrg = new Map<string, any>()
  for (const cert of certifications) {
    if (!certByOrg.has(cert.organizationId)) {
      certByOrg.set(cert.organizationId, cert)
    }
  }

  // 3. Récupérer les plans d'accompagnement (exclure ceux pas encore autonomes)
  const plans = await prisma.accompanimentPlan.findMany({
    where: { phase: { in: ["AUTONOMOUS", "CERTIFIED"] } },
    select: { organizationId: true },
  })
  const autonomousOrgs = new Set(plans.map((p) => p.organizationId))

  // 4. Scorer chaque organisation
  const candidates: MatchCandidate[] = []

  for (const org of organizations) {
    const cert = certByOrg.get(org.id)
    const certLevel = cert?.level || null

    // Filtrer : exclure les non-certifiés et les non-autonomes
    if (!certLevel) continue
    if (!autonomousOrgs.has(org.id)) continue

    // Filtrer par certification minimum si spécifié
    if (minCertification && CERT_RANKS[certLevel] < CERT_RANKS[minCertification]) continue

    const reasons: string[] = []
    let score = 0

    // --- Zone matching (30 pts) ---
    const orgZones = getOrgZones(org)
    const matchedZones = zones.filter((z) => orgZones.includes(z.toUpperCase()))
    const zoneScore = zones.length > 0 ? (matchedZones.length / zones.length) * 30 : 15 // Si pas de zone spécifiée, score neutre

    if (matchedZones.length > 0) {
      reasons.push(`Couvre ${matchedZones.join(", ")}`)
    }
    score += zoneScore

    // --- Certification (25 pts) ---
    const certScore = (CERT_RANKS[certLevel] / 4) * 25
    reasons.push(`Certification ${certLevel}`)
    score += certScore

    // --- Capacité (20 pts) ---
    const totalTeamCapacity = org.teams.reduce((sum, t) => sum + t.capacity, 0)
    const currentActiveVolume = org.contractAssignments
      .filter((a) => a.status === "ACTIVE")
      .reduce((sum, a) => sum + a.volumeAssigned, 0)
    const availableCapacity = Math.max(0, totalTeamCapacity * 30 - currentActiveVolume) // ~30 adhésions/mois par slot

    const capacityRatio = volumeNeeded > 0
      ? Math.min(1, availableCapacity / volumeNeeded)
      : 1
    const capacityScore = capacityRatio * 20

    if (availableCapacity >= volumeNeeded) {
      reasons.push(`Capacité suffisante (${availableCapacity} dispo)`)
    } else if (availableCapacity > 0) {
      reasons.push(`Capacité partielle (${availableCapacity}/${volumeNeeded})`)
    }
    score += capacityScore

    // --- Qualité historique (15 pts) ---
    const completedAssignments = org.contractAssignments.filter((a) => a.qualityScore !== null)
    const avgQuality = completedAssignments.length > 0
      ? completedAssignments.reduce((sum, a) => sum + (a.qualityScore || 0), 0) / completedAssignments.length
      : 50 // Neutre si pas d'historique

    const qualityScore = (avgQuality / 100) * 15
    if (avgQuality >= 75) reasons.push(`Qualité élevée (${avgQuality.toFixed(0)}/100)`)
    score += qualityScore

    // --- Fiabilité (10 pts) ---
    const assignmentsWithVolume = org.contractAssignments.filter((a) => a.volumeAssigned > 0)
    const avgRealization = assignmentsWithVolume.length > 0
      ? assignmentsWithVolume.reduce((sum, a) => sum + a.volumeRealized / a.volumeAssigned, 0) / assignmentsWithVolume.length
      : 0.5 // Neutre si pas d'historique

    const reliabilityScore = Math.min(1, avgRealization) * 10
    if (avgRealization >= 0.8) reasons.push(`Fiable (${(avgRealization * 100).toFixed(0)}% réalisation)`)
    score += reliabilityScore

    candidates.push({
      organizationId: org.id,
      organizationName: org.name,
      score: Math.round(score),
      reasons,
      certificationLevel: certLevel,
      availableCapacity,
      zonesMatch: matchedZones,
      qualityScore: avgQuality,
      currentLoad: currentActiveVolume,
    })
  }

  // 5. Trier par score décroissant
  return candidates.sort((a, b) => b.score - a.score)
}

/**
 * Propose une répartition optimale du volume entre les top candidats
 */
export function proposeAllocation(
  candidates: MatchCandidate[],
  totalVolume: number,
  maxPartners: number = 3
): { organizationId: string; name: string; volumeProposed: number; score: number }[] {
  const topCandidates = candidates.slice(0, maxPartners)
  let remaining = totalVolume

  const allocation: { organizationId: string; name: string; volumeProposed: number; score: number }[] = []

  for (const candidate of topCandidates) {
    if (remaining <= 0) break

    // Attribuer proportionnellement à la capacité disponible, plafonné au restant
    const proposed = Math.min(
      candidate.availableCapacity,
      remaining,
      Math.ceil(totalVolume * (candidate.score / 100)) // Pondéré par le score
    )

    if (proposed > 0) {
      allocation.push({
        organizationId: candidate.organizationId,
        name: candidate.organizationName,
        volumeProposed: proposed,
        score: candidate.score,
      })
      remaining -= proposed
    }
  }

  // Si reste du volume non attribué, répartir sur le premier
  if (remaining > 0 && allocation.length > 0) {
    allocation[0].volumeProposed += remaining
  }

  return allocation
}

/**
 * Extraire les zones d'une organisation à partir de ses assignments passés
 */
function getOrgZones(org: any): string[] {
  const zones = new Set<string>()
  for (const assignment of org.contractAssignments) {
    if (assignment.zonesAssigned) {
      try {
        const parsed = JSON.parse(assignment.zonesAssigned)
        if (Array.isArray(parsed)) {
          parsed.forEach((z: string) => zones.add(z.toUpperCase()))
        }
      } catch {
        // ignore parse errors
      }
    }
  }
  // Ajouter les zones de l'adresse si disponible
  if (org.address) {
    const addr = org.address.toUpperCase()
    if (addr.includes("PARIS") || addr.includes("IDF")) zones.add("IDF")
    if (addr.includes("LYON") || addr.includes("RHÔNE") || addr.includes("RHONE")) zones.add("RHÔNE-ALPES")
    if (addr.includes("MARSEILLE") || addr.includes("PACA")) zones.add("PACA")
    if (addr.includes("LILLE") || addr.includes("NORD")) zones.add("NORD")
    if (addr.includes("BORDEAUX")) zones.add("NOUVELLE-AQUITAINE")
  }
  return Array.from(zones)
}
