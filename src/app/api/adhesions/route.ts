import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createAdhesionSchema, validate } from "@/lib/validations"
import { getSession } from "@/lib/auth"
import { audit, auditFromRequest, AuditActions } from "@/lib/audit"
import { logger } from "@/lib/logger"
import { getFormTemplate } from "@/lib/form-templates"
import {
  adhesionEvidenceEmail,
  generateAdhesionEvidencePdf,
  sha256,
} from "@/lib/adhesion-evidence"
import { sendEmail } from "@/lib/email"

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const campaignId = searchParams.get("campaignId")
  const recruiterId = searchParams.get("recruiterId")
  const status = searchParams.get("status")
  const teamId = searchParams.get("teamId")
  const from = searchParams.get("from")
  const to = searchParams.get("to")
  const page = parseInt(searchParams.get("page") || "1")
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100)

  // Build tenant-scoped where clause
  const where: Record<string, unknown> = {}
  if (campaignId) where.campaignId = campaignId
  if (recruiterId) where.recruiterId = recruiterId
  if (status) where.status = status

  // FIX PB3: Filtre par date (from/to)
  if (from || to) {
    const createdAt: Record<string, Date> = {}
    if (from) createdAt.gte = new Date(from)
    if (to) {
      const toDate = new Date(to)
      toDate.setHours(23, 59, 59, 999)
      createdAt.lte = toDate
    }
    where.createdAt = createdAt
  }

  // FIX PB5: Filtre par équipe
  if (teamId) {
    where.recruiter = { teamId }
  }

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
    select: {
      id: true,
      name: true,
      organizationId: true,
      contractId: true,
      organization: { select: { name: true, email: true } },
    },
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

  if (!data.signature) {
    return NextResponse.json(
      { error: "La signature du donateur est requise." },
      { status: 400 }
    )
  }
  const signature = data.signature

  const template = await getFormTemplate(data.campaignId, campaign.organizationId ?? undefined)
  if (!template.templateId || !template.legalText?.trim()) {
    return NextResponse.json(
      {
        error:
          "L'association doit publier ses mentions légales validées avant toute collecte.",
      },
      { status: 422 }
    )
  }
  const legalText = template.legalText.trim()

  let consentSnapshot: Record<string, unknown> = {}
  if (data.customFields) {
    try {
      consentSnapshot = JSON.parse(data.customFields) as Record<string, unknown>
    } catch {
      return NextResponse.json({ error: "Consentements invalides." }, { status: 400 })
    }
  }
  const privacyField = template.fields.find(
    (field) => field.id === "privacyNoticeAcknowledged" && field.required
  )
  if (privacyField && consentSnapshot.privacyNoticeAcknowledged !== true) {
    return NextResponse.json(
      { error: "La confirmation de l'information sur les données personnelles est requise." },
      { status: 400 }
    )
  }

  // Séparer customFields des données core
  const {
    customFields,
    recruiterId: _ignoreRecruiterId,
    signature: _ignoreSignature,
    ...coreData
  } = data
  const templateVersionHash = sha256(
    JSON.stringify({
      templateId: template.templateId,
      updatedAt: template.templateUpdatedAt,
      legalText,
      fields: template.fields,
    })
  )
  const signatureHash = sha256(signature)

  const adhesion = await prisma.$transaction(async (tx) => {
    const created = await tx.adhesion.create({
      data: {
        ...coreData,
        recruiterId,
        customFields: customFields || null,
        signatureUrl: signature,
        ibanValid: false,
        status: "PENDING",
      },
    })
    await tx.adhesionEvidence.create({
      data: {
        adhesionId: created.id,
        templateId: template.templateId,
        templateVersionHash,
        legalTextSnapshot: legalText,
        consentSnapshot: JSON.stringify(consentSnapshot),
        signatureDataUrl: signature,
        signatureHash,
      },
    })
    return created
  })

  const contract = campaign.contractId
    ? await prisma.contract.findUnique({
        where: { id: campaign.contractId },
        select: { clientEmail: true },
      })
    : null
  const clientEmail = contract?.clientEmail ?? campaign.organization?.email
  const evidenceDocument = {
    adhesionId: adhesion.id,
    donorName: `${adhesion.donorFirstName} ${adhesion.donorLastName}`,
    donorEmail: adhesion.donorEmail,
    iban: adhesion.iban,
    monthlyAmount: adhesion.monthlyAmount,
    campaignName: campaign.name,
    organizationName: campaign.organization?.name ?? "Association",
    legalText,
    signedAt: adhesion.createdAt,
    templateVersionHash,
    signatureHash,
    signatureDataUrl: signature,
  }
  const attachment = {
    filename: `adhesion-${adhesion.id}.pdf`,
    content: (await generateAdhesionEvidencePdf(evidenceDocument)).toString("base64"),
  }
  const deliveries = await Promise.all([
    sendEmail({
      to: adhesion.donorEmail,
      ...adhesionEvidenceEmail(evidenceDocument, "donor"),
      attachments: [attachment],
    }),
    clientEmail && clientEmail !== adhesion.donorEmail
      ? sendEmail({
          to: clientEmail,
          ...adhesionEvidenceEmail(evidenceDocument, "client"),
          attachments: [attachment],
        })
      : Promise.resolve(null),
  ])
  const [donorDelivery, clientDelivery] = deliveries
  await prisma.adhesionEvidence.update({
    where: { adhesionId: adhesion.id },
    data: {
      donorCopySentAt: donorDelivery?.success ? new Date() : null,
      clientCopySentAt: clientDelivery?.success ? new Date() : null,
    },
  })
  if (!donorDelivery?.success || (clientEmail && clientEmail !== adhesion.donorEmail && !clientDelivery?.success)) {
    logger.error(
      { adhesionId: adhesion.id, donorDelivered: donorDelivery?.success, clientDelivered: clientDelivery?.success },
      "Adhesion evidence copy delivery failed"
    )
  }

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
      evidence: {
        templateId: template.templateId,
        templateVersionHash,
        signatureHash,
        donorCopyDelivered: donorDelivery?.success ?? false,
        clientCopyDelivered: clientDelivery?.success ?? false,
      },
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

  return NextResponse.json(
    {
      id: adhesion.id,
      status: adhesion.status,
      createdAt: adhesion.createdAt,
      copyDelivery: {
        donor: donorDelivery?.success ?? false,
        client: clientEmail ? clientDelivery?.success ?? false : false,
      },
    },
    { status: 201 }
  )
}
