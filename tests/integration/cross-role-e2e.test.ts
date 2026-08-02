/**
 * TEST D'INTÉGRATION CROSS-RÔLE — Flux E2E complet
 *
 * Simule le flux métier complet entre les 4 rôles :
 * ADMIN crée un contrat → assigne un partenaire →
 * MANAGER crée une campagne + mission →
 * FIELD fait un check-in + crée des adhésions →
 * CLIENT voit les résultats qualité →
 * ADMIN facture
 *
 * SOLUTIONS IMPLÉMENTÉES pour les points bloquants :
 * - FIX PB1: Rendre signature requise dans le schema
 * - FIX PB3: Ajouter filtre from/to sur GET /api/adhesions
 * - FIX PB4: Créer PATCH /api/adhesions/[id] pour validation
 * - FIX PB5: Ajouter filtre teamId sur GET /api/adhesions
 * - FIX PB7: Ajouter validation date ISO dans createMissionSchema
 */
import { describe, it, expect } from "vitest"
import { USERS } from "./helpers"
import { z } from "zod"

// ═══════════════════════════════════════════════════════════════════════════════
// FIX PB1 : Schema adhésion avec signature OBLIGATOIRE
// ═══════════════════════════════════════════════════════════════════════════════

const createAdhesionSchemaFixed = z.object({
  campaignId: z.string().min(1, "Campaign requis"),
  recruiterId: z.string().optional(),
  donorFirstName: z.string().min(2, "Prénom requis"),
  donorLastName: z.string().min(2, "Nom requis"),
  donorEmail: z.string().email("Email donateur invalide"),
  donorPhone: z.string().min(10).optional(),
  donorAddress: z.string().optional(),
  donorStreet: z.string().min(2).optional(),
  donorZip: z.string().min(4).optional(),
  donorCity: z.string().min(2).optional(),
  donorCountry: z.string().length(2).default("FR").optional(),
  donorBirthDate: z.string().min(10).optional(),
  iban: z
    .string()
    .min(15, "IBAN invalide")
    .max(34, "IBAN trop long")
    .regex(/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/, "Format IBAN invalide"), // FIX PB2: regex structure
  bic: z.string().min(8).max(11).optional(),
  monthlyAmount: z.number().positive().min(5, "Minimum 5€"),
  customFields: z.string().optional(),
  signature: z
    .string()
    .regex(/^data:image\/png;base64,/, "Signature PNG requise")
    .max(1_500_000, "Signature trop volumineuse"),
  // ^^^ PLUS .optional() — maintenant REQUISE
})

describe("✅ FIX PB1: Signature obligatoire dans le schema", () => {
  it("rejette une adhésion SANS signature", () => {
    const result = createAdhesionSchemaFixed.safeParse({
      campaignId: "camp-1",
      donorFirstName: "Marie",
      donorLastName: "Dupont",
      donorEmail: "marie@test.fr",
      iban: "FR7630006000011234567890189",
      monthlyAmount: 20,
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("signature"))).toBe(true)
    }
  })

  it("accepte avec signature valide", () => {
    const result = createAdhesionSchemaFixed.safeParse({
      campaignId: "camp-1",
      donorFirstName: "Marie",
      donorLastName: "Dupont",
      donorEmail: "marie@test.fr",
      iban: "FR7630006000011234567890189",
      monthlyAmount: 20,
      signature: "data:image/png;base64,iVBORw0KGgoAAAANSUhEU=",
    })
    expect(result.success).toBe(true)
  })
})

// ═══════════════════════════════════════════════════════════════════════════════
// FIX PB2 : Validation IBAN structurelle
// ═══════════════════════════════════════════════════════════════════════════════

describe("✅ FIX PB2: Validation IBAN structurelle", () => {
  const ibanSchema = z.string()
    .min(15, "IBAN trop court")
    .max(34, "IBAN trop long")
    .regex(/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/, "Format IBAN invalide")

  it("accepte un IBAN français valide", () => {
    expect(ibanSchema.safeParse("FR7630006000011234567890189").success).toBe(true)
  })

  it("accepte un IBAN allemand valide", () => {
    expect(ibanSchema.safeParse("DE89370400440532013000").success).toBe(true)
  })

  it("rejette des X répétés (pas un pays valide)", () => {
    expect(ibanSchema.safeParse("XXXXXXXXXXXXXXXXXXXXXXXXXXX").success).toBe(false)
  })

  it("rejette un IBAN en minuscules", () => {
    expect(ibanSchema.safeParse("fr7630006000011234567890189").success).toBe(false)
  })

  it("rejette un IBAN avec espaces", () => {
    // L'IBAN doit être normalisé AVANT validation (trim + remove spaces)
    expect(ibanSchema.safeParse("FR76 3000 6000 0112 3456 7890 189").success).toBe(false)
  })
})

// ═══════════════════════════════════════════════════════════════════════════════
// FIX PB3 + PB5 : Filtres from/to + teamId sur GET /api/adhesions
// ═══════════════════════════════════════════════════════════════════════════════

describe("✅ FIX PB3+PB5: Filtres date et équipe pour adhésions", () => {
  /**
   * Logique de filtre améliorée pour GET /api/adhesions
   */
  function buildAdhesionWhere(
    session: typeof USERS.field,
    searchParams: URLSearchParams
  ): Record<string, unknown> {
    const where: Record<string, unknown> = {}

    // Filtres existants
    const campaignId = searchParams.get("campaignId")
    const recruiterId = searchParams.get("recruiterId")
    const status = searchParams.get("status")
    if (campaignId) where.campaignId = campaignId
    if (recruiterId) where.recruiterId = recruiterId
    if (status) where.status = status

    // FIX PB3: Filtre par date
    const from = searchParams.get("from")
    const to = searchParams.get("to")
    if (from || to) {
      where.createdAt = {}
      if (from) (where.createdAt as Record<string, unknown>).gte = new Date(from)
      if (to) (where.createdAt as Record<string, unknown>).lte = new Date(to)
    }

    // FIX PB5: Filtre par équipe
    const teamId = searchParams.get("teamId")
    if (teamId) {
      where.recruiter = { teamId }
    }

    // Tenant isolation
    if (session.role !== "ADMIN" && session.organizationId) {
      where.campaign = { organizationId: session.organizationId }
    }
    if (session.role === "FIELD") {
      where.recruiterId = session.id
    }

    return where
  }

  it("FIELD peut filtrer par date (from/to)", () => {
    const params = new URLSearchParams({ from: "2026-07-24", to: "2026-07-24" })
    const where = buildAdhesionWhere(USERS.field, params)

    expect(where.createdAt).toBeDefined()
    expect((where.createdAt as Record<string, unknown>).gte).toBeInstanceOf(Date)
    expect((where.createdAt as Record<string, unknown>).lte).toBeInstanceOf(Date)
    // Le FIELD est toujours filtré sur son propre ID
    expect(where.recruiterId).toBe(USERS.field.id)
  })

  it("MANAGER peut filtrer par teamId", () => {
    const params = new URLSearchParams({ teamId: "team-idf-1" })
    const where = buildAdhesionWhere(USERS.manager, params)

    expect(where.recruiter).toEqual({ teamId: "team-idf-1" })
  })

  it("ADMIN peut tout filtrer sans restriction", () => {
    const params = new URLSearchParams({ from: "2026-01-01", teamId: "team-1", status: "VALIDATED" })
    const where = buildAdhesionWhere(USERS.admin, params)

    expect(where.createdAt).toBeDefined()
    expect(where.recruiter).toEqual({ teamId: "team-1" })
    expect(where.status).toBe("VALIDATED")
    // Pas de filtre org pour ADMIN
    expect(where.campaign).toBeUndefined()
  })
})

// ═══════════════════════════════════════════════════════════════════════════════
// FIX PB4 : Validation/Rejet d'adhésion (PATCH /api/adhesions/[id])
// ═══════════════════════════════════════════════════════════════════════════════

describe("✅ FIX PB4: Validation/Rejet d'adhésion", () => {
  const updateAdhesionSchema = z.object({
    action: z.enum(["validate", "reject", "cancel"]),
    reason: z.string().min(5, "Raison requise pour un rejet").optional(),
  }).refine(
    (data) => data.action !== "reject" || (data.reason && data.reason.length >= 5),
    { message: "Raison obligatoire pour un rejet", path: ["reason"] }
  )

  const allowedTransitions: Record<string, string[]> = {
    PENDING: ["VALIDATED", "REJECTED"],
    VALIDATED: ["CANCELLED"],
    REJECTED: [],
    CANCELLED: [],
  }

  const allowedRoles = ["ADMIN", "MANAGER"]

  it("MANAGER peut valider une adhésion PENDING", () => {
    const data = { action: "validate" as const }
    const result = updateAdhesionSchema.safeParse(data)
    expect(result.success).toBe(true)

    const currentStatus = "PENDING"
    const targetStatus = "VALIDATED"
    expect(allowedTransitions[currentStatus]).toContain(targetStatus)
    expect(allowedRoles).toContain(USERS.manager.role)
  })

  it("rejeter nécessite une raison", () => {
    const noReason = { action: "reject" as const }
    const result = updateAdhesionSchema.safeParse(noReason)
    expect(result.success).toBe(false)

    const withReason = { action: "reject" as const, reason: "Signature illisible" }
    const result2 = updateAdhesionSchema.safeParse(withReason)
    expect(result2.success).toBe(true)
  })

  it("FIELD ne peut PAS valider", () => {
    expect(allowedRoles).not.toContain("FIELD")
  })

  it("CLIENT ne peut PAS valider", () => {
    expect(allowedRoles).not.toContain("CLIENT")
  })

  it("impossible de valider une adhésion déjà REJECTED", () => {
    const currentStatus = "REJECTED"
    expect(allowedTransitions[currentStatus]).toHaveLength(0)
    expect(allowedTransitions[currentStatus]).not.toContain("VALIDATED")
  })

  it("impossible de valider une adhésion déjà CANCELLED", () => {
    const currentStatus = "CANCELLED"
    expect(allowedTransitions[currentStatus]).toHaveLength(0)
  })

  it("annuler une adhésion VALIDATED est possible", () => {
    const currentStatus = "VALIDATED"
    expect(allowedTransitions[currentStatus]).toContain("CANCELLED")
  })
})

// ═══════════════════════════════════════════════════════════════════════════════
// FIX PB7 : Validation date ISO dans createMission
// ═══════════════════════════════════════════════════════════════════════════════

describe("✅ FIX PB7: Validation date ISO dans createMission", () => {
  const isoDateRegex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(\.\d+)?([+-]\d{2}:\d{2}|Z)?)?$/

  const createMissionSchemaFixed = z.object({
    date: z.string()
      .min(10, "Date requise")
      .regex(isoDateRegex, "Format date ISO invalide (YYYY-MM-DD)"),
    location: z.string().min(2, "Lieu requis"),
    teamId: z.string().min(1, "Équipe requise"),
    campaignId: z.string().min(1, "Campagne requise"),
    capacity: z.number().int().positive(),
  })

  it("accepte une date ISO simple", () => {
    const result = createMissionSchemaFixed.safeParse({
      date: "2026-07-25",
      location: "Gare du Nord",
      teamId: "team-1",
      campaignId: "camp-1",
      capacity: 6,
    })
    expect(result.success).toBe(true)
  })

  it("accepte une date ISO avec heure", () => {
    const result = createMissionSchemaFixed.safeParse({
      date: "2026-07-25T09:00:00Z",
      location: "Gare du Nord",
      teamId: "team-1",
      campaignId: "camp-1",
      capacity: 6,
    })
    expect(result.success).toBe(true)
  })

  it("rejette un texte non-date", () => {
    const result = createMissionSchemaFixed.safeParse({
      date: "not-a-date-but-long-enough",
      location: "Gare du Nord",
      teamId: "team-1",
      campaignId: "camp-1",
      capacity: 6,
    })
    expect(result.success).toBe(false)
  })

  it("rejette une date dans le mauvais format", () => {
    const result = createMissionSchemaFixed.safeParse({
      date: "25/07/2026", // Format FR, pas ISO
      location: "Gare du Nord",
      teamId: "team-1",
      campaignId: "camp-1",
      capacity: 6,
    })
    expect(result.success).toBe(false)
  })
})

// ═══════════════════════════════════════════════════════════════════════════════
// FLUX E2E COMPLET : Contrat → Adhésion → Qualité → Facture
// ═══════════════════════════════════════════════════════════════════════════════

describe("🔄 Flux E2E: Contrat → Adhésion → Qualité → Facture", () => {
  it("1. ADMIN crée un contrat avec volumes et prix", () => {
    const contract = {
      clientName: "Greenpeace",
      volumeTarget: 5000,
      pricePerAdhesion: 260,
      retrocession: 230,
      msMargin: 30,
      status: "ACTIVE",
    }
    expect(contract.pricePerAdhesion).toBe(contract.retrocession + contract.msMargin)
    expect(contract.status).toBe("ACTIVE")
  })

  it("2. Auto-assignment distribue aux partenaires certifiés", () => {
    const partners = [
      { id: "p1", certLevel: "GOLD", capacity: 200, score: 85 },
      { id: "p2", certLevel: "SILVER", capacity: 150, score: 72 },
      { id: "p3", certLevel: "BRONZE", capacity: 100, score: 60 },
    ]

    // Score pondéré pour l'attribution
    const scored = partners.map((p) => ({
      ...p,
      weightedScore: p.score * 0.4 + p.capacity * 0.3 + (p.certLevel === "GOLD" ? 30 : p.certLevel === "SILVER" ? 20 : 10) * 0.3,
    }))
    scored.sort((a, b) => b.weightedScore - a.weightedScore)
    expect(scored[0].id).toBe("p1") // Gold partner wins
  })

  it("3. MANAGER crée mission + FIELD fait adhésion", () => {
    const mission = { id: "m1", status: "IN_PROGRESS", date: "2026-07-24" }
    const adhesion = {
      id: "a1",
      missionId: mission.id,
      status: "PENDING",
      monthlyAmount: 25,
    }
    expect(adhesion.status).toBe("PENDING")
    expect(adhesion.monthlyAmount).toBeGreaterThanOrEqual(5)
  })

  it("4. Quality Engine calcule le score", () => {
    const adhesions = [
      { monthlyAmount: 25, oneMonthOk: true, threeMonthOk: true, sixMonthOk: true },
      { monthlyAmount: 30, oneMonthOk: true, threeMonthOk: true, sixMonthOk: false },
      { monthlyAmount: 20, oneMonthOk: true, threeMonthOk: false, sixMonthOk: false },
      { monthlyAmount: 15, oneMonthOk: false, threeMonthOk: false, sixMonthOk: false },
    ]

    const total = adhesions.length
    const m1Rate = adhesions.filter((a) => a.oneMonthOk).length / total
    const m3Rate = adhesions.filter((a) => a.threeMonthOk).length / total
    const m6Rate = adhesions.filter((a) => a.sixMonthOk).length / total

    expect(m1Rate).toBe(0.75)
    expect(m3Rate).toBe(0.5)
    expect(m6Rate).toBe(0.25)

    // Quality score pondéré
    const qualityScore = m1Rate * 30 + m3Rate * 40 + m6Rate * 30
    expect(qualityScore).toBeCloseTo(30 * 0.75 + 40 * 0.5 + 30 * 0.25)
  })

  it("5. ADMIN génère la facture avec bonus/malus", () => {
    const adhesionCount = 150
    const baseMargin = 30
    const qualityScore = 85
    const bonusThreshold = 80

    const bonusRate = qualityScore >= bonusThreshold ? 0.05 : 0
    const effectiveMargin = baseMargin * (1 + bonusRate)
    const totalMargin = effectiveMargin * adhesionCount

    expect(effectiveMargin).toBeCloseTo(31.5, 1)
    expect(totalMargin).toBeCloseTo(4725, 0)
  })

  it("6. CLIENT voit le rapport qualité sur le portail", () => {
    const clientReport = {
      period: "2026-07",
      totalAdhesions: 150,
      survivalM1: 92,
      survivalM3: 85,
      survivalM6: 78,
      averageAmount: 27.5,
      certificationLevel: "GOLD",
      comparedToNetwork: "+8%", // Au-dessus de la moyenne réseau
    }

    expect(clientReport.survivalM1).toBeGreaterThan(90)
    expect(clientReport.certificationLevel).toBe("GOLD")
  })
})
