import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const { id: missionId } = await params

  // Find active checkin for this user on this mission
  const existingCheckin = await prisma.checkin.findFirst({
    where: {
      userId: session.id,
      missionId,
      checkOutAt: null,
    },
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
}
