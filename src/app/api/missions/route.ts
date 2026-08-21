import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createMissionSchema, validate } from "@/lib/validations"
import { apiHandler, parsePagination, paginatedResponse } from "@/lib/api-handler"

export const GET = apiHandler({}, async (request, { session }) => {
  const pagination = parsePagination(request)

  // Tenant isolation: scope missions to user's organization
  const where = session.role === "ADMIN" ? {} : {
    campaign: { organizationId: session.organizationId },
  }

  const [missions, total] = await Promise.all([
    prisma.mission.findMany({
      where,
      orderBy: { date: "desc" },
      include: {
        team: { select: { id: true, name: true } },
        campaign: { select: { id: true, name: true, client: true } },
        _count: { select: { checkins: true } },
      },
      skip: pagination.skip,
      take: pagination.take,
    }),
    prisma.mission.count({ where }),
  ])

  return paginatedResponse(missions, total, pagination)
})

export const POST = apiHandler(
  { roles: ["ADMIN", "MANAGER"] },
  async (request, { session }) => {
    const body = await request.json()
    const validation = validate(createMissionSchema, body)

    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 })
    }

    const { date, location, teamId, campaignId, capacity } = validation.data

    // Verify team exists and belongs to the user's org
    const team = await prisma.team.findUnique({ where: { id: teamId } })
    if (!team) {
      return NextResponse.json({ error: "Équipe introuvable" }, { status: 404 })
    }
    if (session.role !== "ADMIN" && team.organizationId !== session.organizationId) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }

    // Verify campaign exists and belongs to the user's org
    const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } })
    if (!campaign) {
      return NextResponse.json({ error: "Campagne introuvable" }, { status: 404 })
    }
    if (session.role !== "ADMIN" && campaign.organizationId !== session.organizationId) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }

    const mission = await prisma.mission.create({
      data: {
        date: new Date(date),
        location,
        teamId,
        campaignId,
        capacity,
        status: "PLANNED",
      },
      include: {
        team: { select: { id: true, name: true } },
        campaign: { select: { id: true, name: true, client: true } },
      },
    })

    return NextResponse.json(mission, { status: 201 })
  }
)
