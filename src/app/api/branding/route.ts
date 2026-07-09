import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const brandingSchema = z.object({
  logoUrl: z.string().url().optional(),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Format hex invalide (ex: #00b33c)").optional(),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Format hex invalide").optional(),
})

/**
 * GET /api/branding — Récupérer le branding de mon organisation
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || !session.organizationId) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const org = await prisma.organization.findUnique({
    where: { id: session.organizationId },
    select: { name: true, logoUrl: true, primaryColor: true, accentColor: true },
  })

  return NextResponse.json(org)
}

/**
 * PATCH /api/branding — Mettre à jour le branding (CLIENT ou MANAGER)
 */
export async function PATCH(request: NextRequest) {
  const session = await getSession()
  if (!session || !session.organizationId) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  // Seuls les MANAGER, CLIENT et ADMIN peuvent modifier le branding
  if (!["ADMIN", "MANAGER", "CLIENT"].includes(session.role)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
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
