import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { z } from "zod"

// ─── VALIDATION SCHEMAS ─────────────────────────────────────────────────────

const actionSchema = z.object({
  type: z.enum(["email", "notification", "webhook", "update_record"]),
  config: z.record(z.string(), z.unknown()),
})

const conditionSchema = z.object({
  field: z.string(),
  operator: z.enum([">", "<", ">=", "<=", "==", "!="]),
  value: z.union([z.number(), z.string(), z.boolean()]),
}).nullable().optional()

const createTriggerSchema = z.object({
  eventType: z.string().min(1),
  label: z.string().min(1).max(200),
  active: z.boolean().default(true),
  condition: conditionSchema,
  actions: z.array(actionSchema).min(1),
  priority: z.number().int().min(0).max(100).default(0),
  cooldownMs: z.number().int().min(0).default(0),
})

const updateTriggerSchema = createTriggerSchema.partial()

// ─── GET /api/automation/triggers ───────────────────────────────────────────

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }
  if (session.role !== "ADMIN" && session.role !== "MANAGER") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const eventType = searchParams.get("eventType")
  const activeOnly = searchParams.get("active") === "true"

  const where: Record<string, unknown> = {}

  // Tenant isolation: MANAGER sees only their org triggers + globals
  if (session.role === "MANAGER") {
    where.OR = [
      { organizationId: session.organizationId },
      { organizationId: null },
    ]
  }

  if (eventType) {
    where.eventType = eventType
  }

  if (activeOnly) {
    where.active = true
  }

  const triggers = await prisma.automationTrigger.findMany({
    where,
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
  })

  // Parse JSON fields for response
  const parsed = triggers.map((t) => ({
    ...t,
    condition: t.condition ? JSON.parse(t.condition) : null,
    actions: JSON.parse(t.actions),
  }))

  return NextResponse.json({ triggers: parsed, total: parsed.length })
}

// ─── POST /api/automation/triggers ──────────────────────────────────────────

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }
  if (session.role !== "ADMIN") {
    return NextResponse.json({ error: "Seuls les admins peuvent créer des triggers" }, { status: 403 })
  }

  const body = await request.json()
  const parsed = createTriggerSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const { eventType, label, active, condition, actions, priority, cooldownMs } = parsed.data

  const trigger = await prisma.automationTrigger.create({
    data: {
      organizationId: body.organizationId || null, // null = global
      eventType,
      label,
      active,
      condition: condition ? JSON.stringify(condition) : null,
      actions: JSON.stringify(actions),
      priority,
      cooldownMs,
    },
  })

  return NextResponse.json({
    trigger: {
      ...trigger,
      condition: trigger.condition ? JSON.parse(trigger.condition) : null,
      actions: JSON.parse(trigger.actions),
    },
  }, { status: 201 })
}

// ─── PATCH /api/automation/triggers?id=xxx ──────────────────────────────────

export async function PATCH(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }
  if (session.role !== "ADMIN") {
    return NextResponse.json({ error: "Seuls les admins peuvent modifier des triggers" }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")

  if (!id) {
    return NextResponse.json({ error: "ID requis" }, { status: 400 })
  }

  const existing = await prisma.automationTrigger.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: "Trigger non trouvé" }, { status: 404 })
  }

  const body = await request.json()
  const parsed = updateTriggerSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const updateData: Record<string, unknown> = {}

  if (parsed.data.eventType !== undefined) updateData.eventType = parsed.data.eventType
  if (parsed.data.label !== undefined) updateData.label = parsed.data.label
  if (parsed.data.active !== undefined) updateData.active = parsed.data.active
  if (parsed.data.priority !== undefined) updateData.priority = parsed.data.priority
  if (parsed.data.cooldownMs !== undefined) updateData.cooldownMs = parsed.data.cooldownMs
  if (parsed.data.condition !== undefined) {
    updateData.condition = parsed.data.condition ? JSON.stringify(parsed.data.condition) : null
  }
  if (parsed.data.actions !== undefined) {
    updateData.actions = JSON.stringify(parsed.data.actions)
  }

  const updated = await prisma.automationTrigger.update({
    where: { id },
    data: updateData,
  })

  return NextResponse.json({
    trigger: {
      ...updated,
      condition: updated.condition ? JSON.parse(updated.condition) : null,
      actions: JSON.parse(updated.actions),
    },
  })
}

// ─── DELETE /api/automation/triggers?id=xxx ──────────────────────────────────

export async function DELETE(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }
  if (session.role !== "ADMIN") {
    return NextResponse.json({ error: "Seuls les admins peuvent supprimer des triggers" }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")

  if (!id) {
    return NextResponse.json({ error: "ID requis" }, { status: 400 })
  }

  const existing = await prisma.automationTrigger.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: "Trigger non trouvé" }, { status: 404 })
  }

  await prisma.automationTrigger.delete({ where: { id } })

  return NextResponse.json({ deleted: true, id })
}
