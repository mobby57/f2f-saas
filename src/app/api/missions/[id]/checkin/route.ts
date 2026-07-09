import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { checkMissionCapacity } from "@/lib/automation.service"

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const { id: missionId } = await params

  // Verify mission exists and is active
  const mission = await prisma.mission.findUnique({
    where: { id: missionId },
    include: {
      _count: { select: { checkins: true } },
      campaign: { select: { organizationId: true } },
    },
  })

  if (!mission) {
    return NextResponse.json({ error: "Mission introuvable" }, { status: 404 })
  }

  // Tenant isolation
  if (session.role !== "ADMIN" && mission.campaign.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  if (mission.status === "CANCELLED" || mission.status === "COMPLETED") {
    return NextResponse.json(
      { error: "Impossible de s'enregistrer sur une mission terminée ou annulée" },
      { status: 400 }
    )
  }

  // Enforce capacity
  if (mission._count.checkins >= mission.capacity) {
    return NextResponse.json(
      { error: `Mission complète — capacité maximale atteinte (${mission.capacity} collecteurs)` },
      { status: 409 }
    )
  }

  // Check if user already has an active checkin on this mission
  const existingCheckin = await prisma.checkin.findFirst({
    where: {
      userId: session.id,
      missionId,
      checkOutAt: null,
    },
  })

  if (existingCheckin) {
    return NextResponse.json(
      { error: "Vous êtes déjà enregistré sur cette mission" },
      { status: 409 }
    )
  }

  const checkin = await prisma.checkin.create({
    data: {
      userId: session.id,
      missionId,
      checkInAt: new Date(),
    },
  })

  // Check capacity thresholds and emit events
  await checkMissionCapacity(missionId)

  return NextResponse.json(checkin, { status: 201 })
}
