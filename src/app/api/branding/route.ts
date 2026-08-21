import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { apiHandler } from "@/lib/api-handler"

const brandingSchema = z.object({
  logoUrl: z.string().url().optional(),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Format hex invalide (ex: #00b33c)").optional(),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Format hex invalide").optional(),
})

export const GET = apiHandler({}, async (_request, { session }) => {
  if (!session.organizationId) {
    return NextResponse.json({ error: "Aucune organisation associée" }, { status: 400 })
  }

  const org = await prisma.organization.findUnique({
    where: { id: session.organizationId },
    select: { name: true, logoUrl: true, primaryColor: true, accentColor: true },
  })

  return NextResponse.json(org)
})

export const PATCH = apiHandler(
  { roles: ["ADMIN", "MANAGER", "CLIENT"] },
  async (request, { session }) => {
    if (!session.organizationId) {
      return NextResponse.json({ error: "Aucune organisation associée" }, { status: 400 })
    }

    const body = await request.json()
    const parsed = brandingSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const updated = await prisma.organization.update({
      where: { id: session.organizationId },
      data: {
        logoUrl: parsed.data.logoUrl,
        primaryColor: parsed.data.primaryColor,
        accentColor: parsed.data.accentColor,
      },
      select: { name: true, logoUrl: true, primaryColor: true, accentColor: true },
    })

    return NextResponse.json(updated)
  }
)
