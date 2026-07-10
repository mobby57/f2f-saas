import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiHandler } from "@/lib/api-handler"

export const GET = apiHandler({}, async (_request, { session, params }) => {
  const { id } = params

  if (session.role !== "ADMIN" && session.organizationId !== id) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  const org = await prisma.organization.findUnique({
    where: { id },
    include: {
      users: { select: { id: true, name: true, email: true, role: true } },
      campaigns: { select: { id: true, name: true, status: true } },
      teams: { select: { id: true, name: true } },
      invoices: { select: { id: true, number: true, status: true, totalGross: true } },
    },
  })

  if (!org) {
    return NextResponse.json({ error: "Organisation non trouvée" }, { status: 404 })
  }

  return NextResponse.json(org)
})

export const PATCH = apiHandler(
  { roles: ["ADMIN"] },
  async (request, { params }) => {
    const { id } = params

    const existing = await prisma.organization.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: "Organisation non trouvée" }, { status: 404 })
    }

    const body = await request.json()
    const org = await prisma.organization.update({ where: { id }, data: body })

    return NextResponse.json(org)
  }
)

export const DELETE = apiHandler(
  { roles: ["ADMIN"] },
  async (_request, { params }) => {
    const { id } = params

    const existing = await prisma.organization.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: "Organisation non trouvée" }, { status: 404 })
    }

    await prisma.organization.delete({ where: { id } })
    return NextResponse.json({ ok: true, message: "Organisation supprimée" })
  }
)
