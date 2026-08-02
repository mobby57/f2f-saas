import { NextResponse } from "next/server"
import { hash } from "bcryptjs"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { apiHandler } from "@/lib/api-handler"
import { audit, auditFromRequest } from "@/lib/audit"
import { logger } from "@/lib/logger"

// ─── SCHEMAS ────────────────────────────────────────────────────────────────

const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  role: z.enum(["ADMIN", "MANAGER", "FIELD", "CLIENT"]).optional(),
  organizationId: z.string().optional().nullable(),
  teamId: z.string().optional().nullable(),
  password: z.string().min(8, "Mot de passe trop court (min 8 caractères)").optional(),
})

// ─── GET /api/users/[id] ────────────────────────────────────────────────────

export const GET = apiHandler(
  { roles: ["ADMIN", "MANAGER"] },
  async (_request, { session, params }) => {
    const { id } = params

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        organizationId: true,
        teamId: true,
        createdAt: true,
        updatedAt: true,
        team: { select: { id: true, name: true } },
        organization: { select: { id: true, name: true } },
        _count: { select: { adhesions: true, checkins: true } },
      },
    })

    if (!user) {
      return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 })
    }

    // MANAGER can only see users in their org
    if (session.role === "MANAGER" && user.organizationId !== session.organizationId) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }

    return NextResponse.json(user)
  }
)

// ─── PATCH /api/users/[id] — Modifier un utilisateur ────────────────────────

export const PATCH = apiHandler(
  { roles: ["ADMIN", "MANAGER"] },
  async (request, { session, params }) => {
    const { id } = params
    const body = await request.json()

    const validation = updateUserSchema.safeParse(body)
    if (!validation.success) {
      const messages = validation.error.issues.map((i) => i.message).join(", ")
      return NextResponse.json({ error: messages }, { status: 400 })
    }

    const data = validation.data

    // Fetch existing user
    const existing = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true, organizationId: true },
    })

    if (!existing) {
      return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 })
    }

    // MANAGER restrictions
    if (session.role === "MANAGER") {
      if (existing.organizationId !== session.organizationId) {
        return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
      }
      // MANAGER can't change role to ADMIN
      if (data.role && data.role === "ADMIN") {
        return NextResponse.json(
          { error: "Seul un ADMIN peut attribuer le rôle ADMIN" },
          { status: 403 }
        )
      }
      // MANAGER can't change org
      if (data.organizationId && data.organizationId !== session.organizationId) {
        return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
      }
    }

    // Can't demote yourself
    if (id === session.id && data.role && data.role !== existing.role) {
      return NextResponse.json(
        { error: "Vous ne pouvez pas changer votre propre rôle" },
        { status: 400 }
      )
    }

    // Build update data
    const updateData: Record<string, unknown> = {}
    if (data.name) updateData.name = data.name
    if (data.role) updateData.role = data.role
    if (data.organizationId !== undefined) updateData.organizationId = data.organizationId
    if (data.teamId !== undefined) updateData.teamId = data.teamId
    if (data.password) updateData.passwordHash = await hash(data.password, 12)

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        organizationId: true,
        teamId: true,
        updatedAt: true,
      },
    })

    // Audit
    const ctx = auditFromRequest(request, session)
    await audit(ctx, {
      action: "user.update",
      resource: "user",
      resourceId: id,
      details: { changes: Object.keys(updateData).filter((k) => k !== "passwordHash") },
    })

    logger.info({ userId: id, updatedBy: session.id }, "User updated")

    return NextResponse.json(updated)
  }
)

// ─── DELETE /api/users/[id] — Désactiver un utilisateur ─────────────────────
// Note: soft-delete (on ne supprime pas, on désactive)

export const DELETE = apiHandler(
  { roles: ["ADMIN"] },
  async (request, { session, params }) => {
    const { id } = params

    if (id === session.id) {
      return NextResponse.json(
        { error: "Vous ne pouvez pas désactiver votre propre compte" },
        { status: 400 }
      )
    }

    const existing = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, role: true },
    })

    if (!existing) {
      return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 })
    }

    // Soft-delete: remove password and clear org/team (prevents login)
    await prisma.user.update({
      where: { id },
      data: {
        passwordHash: null,
        teamId: null,
      },
    })

    // Audit
    const ctx = auditFromRequest(request, session)
    await audit(ctx, {
      action: "user.disable",
      resource: "user",
      resourceId: id,
      details: { email: existing.email, previousRole: existing.role },
    })

    logger.info({ userId: id, disabledBy: session.id }, "User disabled")

    return NextResponse.json({ ok: true, message: "Utilisateur désactivé" })
  }
)
