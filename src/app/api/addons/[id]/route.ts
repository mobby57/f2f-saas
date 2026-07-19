import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { checkRateLimitAsync, RATE_LIMITS, getClientId } from "@/lib/rateLimit"
import { validate } from "@/lib/validations"

const updateAddonSchema = z.object({
  active: z.boolean().optional(),
  price: z.number().min(0).optional(),
  name: z.string().min(2).optional(),
})

async function getAddonOrFail(id: string, ctx: Awaited<ReturnType<typeof getTenantContext>>) {
  const addon = await prisma.addon.findUnique({ where: { id } })
  if (!addon) return { error: "Addon introuvable", status: 404 }
  if (!ctx!.isAdmin && addon.organizationId !== ctx!.organizationId) {
    return { error: "Accès refusé", status: 403 }
  }
  return { addon }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await getTenantContext()
  if (!ctx) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })

  const rl = await checkRateLimitAsync(getClientId(request), RATE_LIMITS.api)
  if (!rl.allowed) return NextResponse.json({ error: "Rate limit dépassé" }, { status: 429 })

  const { id } = await params
  const check = await getAddonOrFail(id, ctx)
  if ("error" in check) return NextResponse.json({ error: check.error }, { status: check.status })

  const body = await request.json()
  const v = validate(updateAddonSchema, body)
  if (!v.success) return NextResponse.json({ error: v.error }, { status: 400 })

  const addon = await prisma.addon.update({ where: { id }, data: v.data })
  return NextResponse.json(addon)
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await getTenantContext()
  if (!ctx) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })

  const rl = await checkRateLimitAsync(getClientId(request), RATE_LIMITS.api)
  if (!rl.allowed) return NextResponse.json({ error: "Rate limit dépassé" }, { status: 429 })

  const { id } = await params
  const check = await getAddonOrFail(id, ctx)
  if ("error" in check) return NextResponse.json({ error: check.error }, { status: check.status })

  await prisma.addon.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
