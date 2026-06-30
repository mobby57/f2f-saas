import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createAdhesionSchema, validate } from "@/lib/validations"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const campaignId = searchParams.get("campaignId")
  const recruiterId = searchParams.get("recruiterId")
  const status = searchParams.get("status")
  const page = parseInt(searchParams.get("page") || "1")
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100)

  const where: Record<string, unknown> = {}
  if (campaignId) where.campaignId = campaignId
  if (recruiterId) where.recruiterId = recruiterId
  if (status) where.status = status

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
  const body = await request.json()

  const validation = validate(createAdhesionSchema, body)
  if (!validation.success) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  const data = validation.data

  // Verify campaign exists
  const campaign = await prisma.campaign.findUnique({ where: { id: data.campaignId } })
  if (!campaign) {
    return NextResponse.json({ error: "Campagne introuvable" }, { status: 404 })
  }

  // Verify recruiter exists
  const recruiter = await prisma.user.findUnique({ where: { id: data.recruiterId } })
  if (!recruiter) {
    return NextResponse.json({ error: "Recruteur introuvable" }, { status: 404 })
  }

  const adhesion = await prisma.adhesion.create({
    data: {
      ...data,
      ibanValid: false,
      status: "PENDING",
    },
  })

  return NextResponse.json(adhesion, { status: 201 })
}
