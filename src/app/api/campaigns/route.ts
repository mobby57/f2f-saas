import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createCampaignSchema, validate } from "@/lib/validations"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const orgId = searchParams.get("organizationId")
  const status = searchParams.get("status")

  const where: Record<string, unknown> = {}
  if (orgId) where.organizationId = orgId
  if (status) where.status = status

  const campaigns = await prisma.campaign.findMany({
    where,
    include: {
      _count: { select: { adhesions: true, missions: true } },
      organization: { select: { name: true } },
    },
    orderBy: { startDate: "desc" },
  })

  return NextResponse.json(campaigns)
}

export async function POST(request: NextRequest) {
  const body = await request.json()

  const validation = validate(createCampaignSchema, body)
  if (!validation.success) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  const { name, client, budget, startDate, endDate, organizationId } = validation.data

  const campaign = await prisma.campaign.create({
    data: {
      name,
      client,
      budget,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      organizationId,
    },
  })

  return NextResponse.json(campaign, { status: 201 })
}
