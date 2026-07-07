import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { createTeamSchema, validate } from "@/lib/validations"
import { getTenantContext, tenantWhere } from "@/lib/tenant"

export async function GET(_req: NextRequest) {
  const ctx = await getTenantContext()
  if (!ctx) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const where = tenantWhere(ctx)

  const teams = await prisma.team.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      members: { select: { id: true, name: true, email: true, role: true } },
      _count: { select: { missions: true, members: true } },
    },
  })

  return NextResponse.json(teams)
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
  const validation = validate(createTeamSchema, body)

  if (!validation.success) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  const { name, organizationId, capacity, memberIds } = validation.data

  // Validate member count against capacity
  if (memberIds && memberIds.length > capacity) {
    return NextResponse.json(
      { error: `Nombre de membres (${memberIds.length}) dépasse la capacité (${capacity})` },
      { status: 400 }
    )
  }

  const team = await prisma.team.create({
    data: {
      name,
      organizationId,
      capacity,
      members: memberIds && memberIds.length > 0
        ? { connect: memberIds.map((id) => ({ id })) }
        : undefined,
    },
    include: {
      members: { select: { id: true, name: true, email: true, role: true } },
      _count: { select: { missions: true, members: true } },
    },
  })

  return NextResponse.json(team, { status: 201 })
}
