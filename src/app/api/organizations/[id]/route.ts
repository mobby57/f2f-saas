import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { apiHandler } from "@/lib/api-handler"
import { DEFAULT_ALLOWED_FORM_FIELD_IDS } from "@/lib/form-data-catalog"

const dataAccessPolicySchema = z.object({
  allowedFormFieldIds: z.array(z.enum(DEFAULT_ALLOWED_FORM_FIELD_IDS as [string, ...string[]])),
}).strict()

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
    const validation = dataAccessPolicySchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json({ error: "Politique d'accès aux données invalide" }, { status: 400 })
    }
    if (!validation.data.allowedFormFieldIds.includes("email") || !validation.data.allowedFormFieldIds.includes("iban")) {
      return NextResponse.json(
        { error: "Les données Email et IBAN sont requises pour un formulaire d'adhésion." },
        { status: 400 }
      )
    }

    const org = await prisma.organization.update({
      where: { id },
      data: { allowedFormFieldIds: JSON.stringify([...new Set(validation.data.allowedFormFieldIds)]) },
    })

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
