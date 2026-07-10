import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { updateTeamSchema, validate } from "@/lib/validations"
import { apiHandler } from "@/lib/api-handler"
import { audit } from "@/lib/audit"

export const GET = apiHandler({}, async (_request, { session, params }) => {
  const { id } = params

  const team = await prisma.team.findUnique({
    where: { id },
    include: {
      organization: { select: { name: true, id: true } },
      members: { select: { id: true, name: true, email: true, role: true } },
      missions: {
        orderBy: { date: "desc" },
        take: 10,
        select: { id: true, date: true, location: true, status: true, capacity: true },
      },
      _count: { select: { missions: true, members: true } },
    },
  })

  if (!team) {
    return NextResponse.json({ error: "Équipe introuvable" }, { status: 404 })
  }

  if (session.role !== "ADMIN" && team.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  return NextResponse.json(team)
})

export const PATCH = apiHandler(
  { roles: ["ADMIN", "MANAGER"] },
  async (request, { session, params }) => {
    const { id } = params
    const body = await request.json()
    const validation = validate(updateTeamSchema, body)

    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 })
    }

    const existing = await prisma.team.findUnique({
      where: { id },
      include: { _count: { select: { members: true } } },
    })

    if (!existing) {
      return NextResponse.json({ error: "Équipe introuvable" }, { status: 404 })
    }

    if (session.role !== "ADMIN" && existing.organizationId !== session.organizationId) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }

    if (validation.data.capacity !== undefined && validation.data.capacity < existing._count.members) {
      return NextResponse.json(
        { error: `La capacité (${validation.data.capacity}) ne peut pas être inférieure au nombre de membres actuels (${existing._count.members})` },
        { status: 400 }
      )
    }

    const team = await prisma.team.update({
      where: { id },
      data: validation.data,
      include: {
        members: { select: { id: true, name: true, email: true, role: true } },
        _count: { select: { missions: true, members: true } },
      },
    })

    if (validation.data.capacity !== undefined && validation.data.capacity !== existing.capacity) {
      await audit(
        { userId: session.id, userEmail: session.email, userRole: session.role },
        {
          action: "team.capacity_changed",
          resource: "team",
          resourceId: id,
          details: {
            previousCapacity: existing.capacity,
            newCapacity: validation.data.capacity,
            currentMembers: existing._count.members,
          },
        }
      )
    }

    return NextResponse.json(team)
  }
)

export const DELETE = apiHandler(
  { roles: ["ADMIN"] },
  async (_request, { session, params }) => {
    const { id } = params

    const existing = await prisma.team.findUnique({
      where: { id },
      include: { _count: { select: { members: true, missions: true } } },
    })

    if (!existing) {
      return NextResponse.json({ error: "Équipe introuvable" }, { status: 404 })
    }

    if (existing.organizationId !== session.organizationId && session.role !== "ADMIN") {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }

    await prisma.user.updateMany({ where: { teamId: id }, data: { teamId: null } })
    await prisma.team.delete({ where: { id } })

    return NextResponse.json({ success: true, message: "Équipe supprimée" })
  }
)
