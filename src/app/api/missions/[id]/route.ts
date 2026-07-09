import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { updateMissionSchema, validate } from "@/lib/validations"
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

  const mission = await prisma.mission.findUnique({
    where: { id },
    include: {
      team: {
        include: { members: { select: { id: true, name: true, email: true } } },
      },
      campaign: { select: { id: true, name: true, client: true, organizationId: true } },
      checkins: {
        include: { user: { select: { id: true, name: true } } },
        orderBy: { checkInAt: "asc" },
      },
      _count: { select: { checkins: true } },
    },
  })

  if (!mission) {
    return NextResponse.json({ error: "Mission introuvable" }, { status: 404 })
  }

  // Tenant isolation
  if (session.role !== "ADMIN" && mission.campaign.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  return NextResponse.json(mission)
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
  const validation = validate(updateMissionSchema, body)

  if (!validation.success) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  const existing = await prisma.mission.findUnique({
    where: { id },
    include: {
      _count: { select: { checkins: true } },
      campaign: { select: { organizationId: true } },
    },
  })

  if (!existing) {
    return NextResponse.json({ error: "Mission introuvable" }, { status: 404 })
  }

  // Tenant isolation
  if (session.role !== "ADMIN" && existing.campaign.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  // Cannot reduce capacity below current check-in count
  if (validation.data.capacity !== undefined && validation.data.capacity < existing._count.checkins) {
    return NextResponse.json(
      { error: `La capacité (${validation.data.capacity}) ne peut pas être inférieure au nombre de check-ins actuels (${existing._count.checkins})` },
      { status: 400 }
    )
  }

  // Build update data — convert date string to Date if present
  const updateData: Record<string, unknown> = { ...validation.data }
  if (updateData.date && typeof updateData.date === "string") {
    updateData.date = new Date(updateData.date as string)
  }

  const mission = await prisma.mission.update({
    where: { id },
    data: updateData,
    include: {
      team: { select: { id: true, name: true } },
      campaign: { select: { id: true, name: true, client: true } },
      _count: { select: { checkins: true } },
    },
  })

  // Audit capacity changes
  if (validation.data.capacity !== undefined && validation.data.capacity !== existing.capacity) {
    await audit(
      { userId: session.id, userEmail: session.email, userRole: session.role },
      {
        action: "mission.capacity_changed",
        resource: "mission",
        resourceId: id,
        details: {
          previousCapacity: existing.capacity,
          newCapacity: validation.data.capacity,
          currentCheckins: existing._count.checkins,
          location: existing.location,
        },
      }
    )
  }

  return NextResponse.json(mission)
}

export async function DELETE(
  _req: NextRequest,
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

  const existing = await prisma.mission.findUnique({
    where: { id },
    include: { campaign: { select: { organizationId: true } } },
  })
  if (!existing) {
    return NextResponse.json({ error: "Mission introuvable" }, { status: 404 })
  }

  // Tenant isolation
  if (session.role !== "ADMIN" && existing.campaign.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  // Cannot delete a mission in progress
  if (existing.status === "IN_PROGRESS") {
    return NextResponse.json(
      { error: "Impossible de supprimer une mission en cours" },
      { status: 400 }
    )
  }

  // Delete associated checkins first
  await prisma.checkin.deleteMany({ where: { missionId: id } })
  await prisma.mission.delete({ where: { id } })

  return NextResponse.json({ success: true, message: "Mission supprimée" })
}
