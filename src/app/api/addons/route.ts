import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getTenantContext, tenantWhere } from "@/lib/tenant"
import { checkRateLimitAsync, RATE_LIMITS, getClientId } from "@/lib/rateLimit"
import { validate } from "@/lib/validations"

const createAddonSchema = z.object({
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, "slug: lowercase, chiffres et tirets uniquement"),
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.number().min(0),
  organizationId: z.string().min(1),
})

const updateAddonSchema = z.object({
  active: z.boolean().optional(),
  price: z.number().min(0).optional(),
  name: z.string().min(2).optional(),
})

export async function GET(request: NextRequest) {
  const ctx = await getTenantContext()
  if (!ctx) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })

  const rl = await checkRateLimitAsync(getClientId(request), RATE_LIMITS.api)
  if (!rl.allowed) return NextResponse.json({ error: "Rate limit dépassé" }, { status: 429 })

  const orgId = new URL(request.url).searchParams.get("orgId")
  const where = {
    ...tenantWhere(ctx),
    ...(orgId && ctx.isAdmin ? { organizationId: orgId } : {}),
  }

  const addons = await prisma.addon.findMany({ where, orderBy: { createdAt: "desc" } })
  return NextResponse.json(addons)
}

export async function POST(request: NextRequest) {
  const ctx = await getTenantContext()
  if (!ctx) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  if (!ctx.isAdmin && ctx.user.role !== "MANAGER") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  const rl = await checkRateLimitAsync(getClientId(request), RATE_LIMITS.api)
  if (!rl.allowed) return NextResponse.json({ error: "Rate limit dépassé" }, { status: 429 })

  const body = await request.json()
  const v = validate(createAddonSchema, body)
  if (!v.success) return NextResponse.json({ error: v.error }, { status: 400 })

  if (!ctx.isAdmin && v.data.organizationId !== ctx.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  const addon = await prisma.addon.create({ data: v.data })
  return NextResponse.json(addon, { status: 201 })
}

export async function PATCH(request: NextRequest) {
  const ctx = await getTenantContext()
  if (!ctx) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })

  const rl = await checkRateLimitAsync(getClientId(request), RATE_LIMITS.api)
  if (!rl.allowed) return NextResponse.json({ error: "Rate limit dépassé" }, { status: 429 })

  const id = new URL(request.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id requis" }, { status: 400 })

  const body = await request.json()
  const v = validate(updateAddonSchema, body)
  if (!v.success) return NextResponse.json({ error: v.error }, { status: 400 })

  const existing = await prisma.addon.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: "Addon introuvable" }, { status: 404 })
  if (!ctx.isAdmin && existing.organizationId !== ctx.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  const addon = await prisma.addon.update({ where: { id }, data: v.data })
  return NextResponse.json(addon)
}

export async function DELETE(request: NextRequest) {
  const ctx = await getTenantContext()
  if (!ctx) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })

  const id = new URL(request.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id requis" }, { status: 400 })

  const existing = await prisma.addon.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: "Addon introuvable" }, { status: 404 })
  if (!ctx.isAdmin && existing.organizationId !== ctx.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  await prisma.addon.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
