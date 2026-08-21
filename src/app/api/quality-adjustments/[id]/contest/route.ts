import { NextResponse } from "next/server"
import { apiHandler } from "@/lib/api-handler"
import { prisma } from "@/lib/prisma"
import { contestAdjustment } from "@/lib/bonus-malus.service"
import { sendNotification } from "@/lib/notifications.service"

export const POST = apiHandler({ roles: ["MANAGER"] }, async (request, { session, params }) => {
  const { id } = params
  const body = await request.json().catch(() => ({})) as { reason?: string }

  const adjustment = await prisma.qualityAdjustment.findUnique({
    where: { id },
  })

  if (!adjustment) {
    return NextResponse.json({ error: "Ajustement introuvable" }, { status: 404 })
  }

  // Fetch org name separately
  const org = await prisma.organization.findUnique({
    where: { id: adjustment.organizationId },
    select: { name: true },
  })

  if (session.role !== "ADMIN" && adjustment.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  if (adjustment.status !== "CALCULATED") {
    return NextResponse.json({ error: "Seuls les ajustements en attente peuvent être contestés" }, { status: 400 })
  }

  await contestAdjustment(id, body.reason)

  await sendNotification({
    type: "QUALITY_ALERT",
    priority: "HIGH",
    title: "Bonus/Malus contesté",
    message: `${org?.name ?? adjustment.organizationId} a contesté un ajustement ${adjustment.type} (${adjustment.period})${body.reason ? ` : ${body.reason}` : ""}`,
    target: { type: "admin" },
    actionUrl: `/dashboard/partner/invoices`,
    actionLabel: "Voir les ajustements",
  })

  const updated = await prisma.qualityAdjustment.findUnique({ where: { id } })
  return NextResponse.json(updated)
})
