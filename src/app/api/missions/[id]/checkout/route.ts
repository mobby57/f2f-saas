import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiHandler } from "@/lib/api-handler"

export const POST = apiHandler({}, async (_request, { session, params }) => {
  const { id: missionId } = params

  const mission = await prisma.mission.findUnique({
    where: { id: missionId },
    include: { campaign: { select: { organizationId: true } } },
  })

  if (!mission) {
    return NextResponse.json({ error: "Mission introuvable" }, { status: 404 })
  }

  if (session.role !== "ADMIN" && mission.campaign.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  const existingCheckin = await prisma.checkin.findFirst({
    where: { userId: session.id, missionId, checkOutAt: null },
    orderBy: { checkInAt: "desc" },
  })

  if (!existingCheckin) {
    return NextResponse.json(
      { error: "Aucun check-in actif sur cette mission" },
      { status: 404 }
    )
  }

  const checkin = await prisma.checkin.update({
    where: { id: existingCheckin.id },
    data: { checkOutAt: new Date() },
  })

  return NextResponse.json(checkin)
})
