import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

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
  const { name, client, budget, startDate, endDate, organizationId } = body

  if (!name || !client || !budget || !startDate) {
    return NextResponse.json(
      { error: "Champs requis : name, client, budget, startDate" },
      { status: 400 }
    )
  }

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
