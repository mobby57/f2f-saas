import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createCampaignSchema, validate } from "@/lib/validations"
import { apiHandler, parsePagination, paginatedResponse } from "@/lib/api-handler"
import { audit, auditFromRequest, AuditActions } from "@/lib/audit"
import { logger } from "@/lib/logger"

export const GET = apiHandler({}, async (request, { session }) => {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status")
  const pagination = parsePagination(request)

  // Build tenant-scoped where clause
  const where: Record<string, unknown> = {}
  if (session.role !== "ADMIN" && session.organizationId) {
    where.organizationId = session.organizationId
  }
  if (status) where.status = status

  const [campaigns, total] = await Promise.all([
    prisma.campaign.findMany({
      where,
      include: {
        _count: { select: { adhesions: true, missions: true } },
        organization: { select: { name: true } },
      },
      orderBy: { startDate: "desc" },
      skip: pagination.skip,
      take: pagination.take,
    }),
    prisma.campaign.count({ where }),
  ])

  return paginatedResponse(campaigns, total, pagination)
})

export const POST = apiHandler(
  { roles: ["ADMIN", "MANAGER", "CLIENT"] },
  async (request, { session }) => {
    const body = await request.json()

    const validation = validate(createCampaignSchema, body)
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 })
    }

    const { name, client, budget, startDate, endDate, organizationId } = validation.data

    // Non-admin can only create for their own org
    const effectiveOrgId = session.role === "ADMIN"
      ? organizationId || session.organizationId
      : session.organizationId

    const campaign = await prisma.campaign.create({
      data: {
        name,
        client,
        budget,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        organizationId: effectiveOrgId,
      },
    })

    // Audit
    const ctx = auditFromRequest(request, session)
    await audit(ctx, {
      action: AuditActions.CAMPAIGN_CREATE,
      resource: "campaign",
      resourceId: campaign.id,
      details: { name, client, budget, organizationId: effectiveOrgId },
    })
    logger.info({ campaignId: campaign.id, name, client, userId: session.id }, "Campaign created")

    return NextResponse.json(campaign, { status: 201 })
  }
)
