import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiHandler } from "@/lib/api-handler"
import { checkMissionCapacity } from "@/lib/automation.service"

export const POST = apiHandler({}, async (_request, { session, params }) => {
  const { id: missionId } = params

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

  if (session.role !== "ADMIN" && mission.campaign.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  if (mission.status === "CANCELLED" || mission.status === "COMPLETED") {
    return NextResponse.json(
      { error: "Impossible de s'enregistrer sur une mission terminée ou annulée" },
      { status: 400 }
    )
  }

  if (mission._count.checkins >= mission.capacity) {
    return NextResponse.json(
      { error: `Mission complète — capacité maximale atteinte (${mission.capacity} collecteurs)` },
      { status: 409 }
    )
  }

  const existingCheckin = await prisma.checkin.findFirst({
    where: { userId: session.id, missionId, checkOutAt: null },
  })

  if (existingCheckin) {
    return NextResponse.json(
      { error: "Vous êtes déjà enregistré sur cette mission" },
      { status: 409 }
    )
  }

  const checkin = await prisma.checkin.create({
    data: { userId: session.id, missionId, checkInAt: new Date() },
  })

  if (mission.status === "PLANNED") {
    await prisma.mission.update({
      where: { id: missionId },
      data: { status: "IN_PROGRESS" },
    })
  }

  await checkMissionCapacity(missionId)

  return NextResponse.json(checkin, { status: 201 })
})
