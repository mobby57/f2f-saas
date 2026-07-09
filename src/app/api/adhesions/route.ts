import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createAdhesionSchema, validate } from "@/lib/validations"
import { getSession } from "@/lib/auth"
import { audit, auditFromRequest, AuditActions } from "@/lib/audit"
import { logger } from "@/lib/logger"

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const campaignId = searchParams.get("campaignId")
  const recruiterId = searchParams.get("recruiterId")
  const status = searchParams.get("status")
  const page = parseInt(searchParams.get("page") || "1")
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100)

  // Build tenant-scoped where clause
  const where: Record<string, unknown> = {}
  if (campaignId) where.campaignId = campaignId
  if (recruiterId) where.recruiterId = recruiterId
  if (status) where.status = status

  // Tenant isolation via campaign relation
  if (session.role !== "ADMIN" && session.organizationId) {
    where.campaign = { organizationId: session.organizationId }
  }

  // FIELD users only see their own adhesions
  if (session.role === "FIELD") {
    where.recruiterId = session.id
  }

  const [adhesions, total] = await Promise.all([
    prisma.adhesion.findMany({
      where,
      include: {
        campaign: { select: { name: true } },
        recruiter: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.adhesion.count({ where }),
  ])

  return NextResponse.json({
    data: adhesions,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  })
}

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const body = await request.json()

  const validation = validate(createAdhesionSchema, body)
  if (!validation.success) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  const data = validation.data

  // Injecter le recruiterId depuis la session si non fourni
  const recruiterId = data.recruiterId || session.id

  // Verify campaign exists and belongs to tenant
  const campaign = await prisma.campaign.findUnique({
    where: { id: data.campaignId },
    select: { id: true, organizationId: true },
  })
  if (!campaign) {
    return NextResponse.json({ error: "Campagne introuvable" }, { status: 404 })
  }
  if (session.role !== "ADMIN" && campaign.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé à cette campagne" }, { status: 403 })
  }

  // Verify recruiter exists
  const recruiter = await prisma.user.findUnique({ where: { id: recruiterId } })
  if (!recruiter) {
    return NextResponse.json({ error: "Recruteur introuvable" }, { status: 404 })
  }

  // Séparer customFields des données core
  const { customFields, recruiterId: _ignoreRecruiterId, ...coreData } = data

  const adhesion = await prisma.adhesion.create({
    data: {
      ...coreData,
      recruiterId,
      customFields: customFields || null,
      ibanValid: false,
      status: "PENDING",
    },
  })

  // ─── AUTOMATION: déclencher les événements post-création ────────────────
  try {
    const { emitAdhesionCreated } = await import("@/lib/automation.service")
    await emitAdhesionCreated(adhesion.id)
  } catch {
    // Non-bloquant : l'automation ne doit pas empêcher la création
  }

  // ─── ONBOARDING ADAPTATIF: parcours personnalisé selon le risque ──────────
  try {
    const { initAdaptiveOnboarding } = await import("@/lib/adaptive-onboarding.service")
    const result = await initAdaptiveOnboarding(adhesion.id)
    // Log le niveau de risque pour monitoring
    if (result.riskAssessment.level === "HIGH") {
      console.warn(`[Adaptive] HIGH risk adhesion: ${adhesion.id} (score: ${result.riskAssessment.score})`)
    }
  } catch {
    // Fallback : onboarding standard si l'adaptatif échoue
    try {
      const { OnboardingService } = await import("@/lib/onboarding/onboarding.service")
      const firstDebitDate = new Date()
      firstDebitDate.setDate(firstDebitDate.getDate() + 30)
      await OnboardingService.initiate(adhesion.id, firstDebitDate)
    } catch {
      // Non-bloquant : sera récupéré par le cron si échec
    }
  }

  // Audit
  const ctx = auditFromRequest(request, session)
  await audit(ctx, {
    action: AuditActions.ADHESION_CREATE,
    resource: 'adhesion',
    resourceId: adhesion.id,
    details: {
      campaignId: data.campaignId,
      donorEmail: data.donorEmail,
      monthlyAmount: data.monthlyAmount,
      hasCustomFields: !!customFields,
    },
  })
  logger.info({ adhesionId: adhesion.id, campaignId: data.campaignId, userId: session.id }, 'Adhesion created')

  // ─── ORCHESTRATEUR: mettre à jour le volumeRealized si campagne liée à un contrat ──
  try {
    const campaign = await prisma.campaign.findUnique({
      where: { id: data.campaignId },
      select: { assignmentId: true },
    })
    if (campaign?.assignmentId) {
      await prisma.contractAssignment.update({
        where: { id: campaign.assignmentId },
        data: { volumeRealized: { increment: 1 } },
      })
    }
  } catch {
    // Non-bloquant
  }

  return NextResponse.json(adhesion, { status: 201 })
}
