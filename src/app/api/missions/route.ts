import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { createMissionSchema, validate } from "@/lib/validations"

export async function GET(_req: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  // Tenant isolation: scope missions to user's organization
  const orgFilter = session.role === "ADMIN" ? {} : {
    campaign: { organizationId: session.organizationId },
  }

  const missions = await prisma.mission.findMany({
    where: orgFilter,
    orderBy: { date: "desc" },
    take: 100,
    include: {
      team: { select: { id: true, name: true } },
      campaign: { select: { id: true, name: true, client: true } },
      _count: { select: { checkins: true } },
    },
  })

  return NextResponse.json(missions)
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  if (session.role !== "ADMIN" && session.role !== "MANAGER") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  const body = await req.json()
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

  // Verify campaign exists, is active, and belongs to the user's org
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
