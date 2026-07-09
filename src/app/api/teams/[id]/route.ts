import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { updateTeamSchema, validate } from "@/lib/validations"
import { audit } from "@/lib/audit"

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const { id } = await params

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

  // Tenant isolation
  if (session.role !== "ADMIN" && team.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  return NextResponse.json(team)
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  if (session.role !== "ADMIN" && session.role !== "MANAGER") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  const { id } = await params
  const body = await req.json()
  const validation = validate(updateTeamSchema, body)

  if (!validation.success) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  // Check team exists
  const existing = await prisma.team.findUnique({
    where: { id },
    include: { _count: { select: { members: true } } },
  })

  if (!existing) {
    return NextResponse.json({ error: "Équipe introuvable" }, { status: 404 })
  }

  // Tenant isolation
  if (session.role !== "ADMIN" && existing.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  // Cannot reduce capacity below current member count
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

  // Audit capacity changes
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

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  if (session.role !== "ADMIN") {
    return NextResponse.json({ error: "Accès refusé — admin uniquement" }, { status: 403 })
  }

  const { id } = await params

  const existing = await prisma.team.findUnique({
    where: { id },
    include: { _count: { select: { members: true, missions: true } } },
  })

  if (!existing) {
    return NextResponse.json({ error: "Équipe introuvable" }, { status: 404 })
  }

  // Tenant isolation (even ADMIN must own the team's org in multi-tenant context)
  if (existing.organizationId !== session.organizationId && session.role !== "ADMIN") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  // Disconnect members before deleting
  await prisma.user.updateMany({
    where: { teamId: id },
    data: { teamId: null },
  })

  await prisma.team.delete({ where: { id } })

  return NextResponse.json({ success: true, message: "Équipe supprimée" })
}
