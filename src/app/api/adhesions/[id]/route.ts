import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { apiHandler } from "@/lib/api-handler"
import { audit, auditFromRequest, AuditActions } from "@/lib/audit"
import { logger } from "@/lib/logger"

// ─── SCHEMAS ────────────────────────────────────────────────────────────────

const updateAdhesionSchema = z
  .object({
    action: z.enum(["validate", "reject", "cancel"]),
    reason: z.string().min(5, "Raison requise (min 5 caractères)").optional(),
  })
  .refine(
    (data) => data.action !== "reject" || (data.reason && data.reason.length >= 5),
    { message: "La raison est obligatoire pour un rejet", path: ["reason"] }
  )

// ─── TRANSITIONS ────────────────────────────────────────────────────────────

const ALLOWED_TRANSITIONS: Record<string, string> = {
  "PENDING:validate": "VALIDATED",
  "PENDING:reject": "REJECTED",
  "VALIDATED:cancel": "CANCELLED",
}

// ─── GET /api/adhesions/[id] ────────────────────────────────────────────────

export const GET = apiHandler({}, async (_request, { session, params }) => {
  const { id } = params

  const adhesion = await prisma.adhesion.findUnique({
    where: { id },
    include: {
      campaign: { select: { name: true, organizationId: true } },
      recruiter: { select: { name: true, email: true, teamId: true } },
      onboarding: true,
    },
  })

  if (!adhesion) {
    return NextResponse.json({ error: "Adhésion introuvable" }, { status: 404 })
  }

  // Tenant isolation
  if (session.role !== "ADMIN" && adhesion.campaign.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  // FIELD can only see their own
  if (session.role === "FIELD" && adhesion.recruiterId !== session.id) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  return NextResponse.json(adhesion)
})

// ─── PATCH /api/adhesions/[id] — Valider / Rejeter / Annuler ────────────────

export const PATCH = apiHandler(
  { roles: ["ADMIN", "MANAGER"] },
  async (request, { session, params }) => {
    const { id } = params
    const body = await request.json()

    const validation = updateAdhesionSchema.safeParse(body)
    if (!validation.success) {
      const messages = validation.error.issues.map((i) => i.message).join(", ")
      return NextResponse.json({ error: messages }, { status: 400 })
    }

    const { action, reason } = validation.data

    // Fetch adhesion with tenant check
    const adhesion = await prisma.adhesion.findUnique({
      where: { id },
      include: {
        campaign: { select: { organizationId: true, assignmentId: true } },
      },
    })

    if (!adhesion) {
      return NextResponse.json({ error: "Adhésion introuvable" }, { status: 404 })
    }

    if (session.role !== "ADMIN" && adhesion.campaign.organizationId !== session.organizationId) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }

    // Check transition is valid
    const transitionKey = `${adhesion.status}:${action}`
    const newStatus = ALLOWED_TRANSITIONS[transitionKey]
    if (!newStatus) {
      return NextResponse.json(
        { error: `Transition impossible : ${adhesion.status} → ${action}` },
        { status: 409 }
      )
    }

    // Apply update
    const updateData: Record<string, unknown> = { status: newStatus }
    if (newStatus === "VALIDATED") {
      updateData.validatedAt = new Date()
    }
    if (newStatus === "CANCELLED") {
      updateData.cancelledAt = new Date()
      updateData.cancellationReason = reason || null
    }
    if (newStatus === "REJECTED") {
      updateData.cancelledAt = new Date()
      updateData.cancellationReason = reason
    }

    const updated = await prisma.adhesion.update({
      where: { id },
      data: updateData,
    })

    // Emit automation events
    try {
      if (newStatus === "VALIDATED") {
        const { emitAdhesionValidated } = await import("@/lib/automation.service")
        await emitAdhesionValidated(id)
      } else if (newStatus === "CANCELLED") {
        const { emitAdhesionCancelled } = await import("@/lib/automation.service")
        await emitAdhesionCancelled(id, reason || "Annulé par manager")
      }
    } catch {
      // Non-bloquant
    }

    // Audit
    const ctx = auditFromRequest(request, session)
    await audit(ctx, {
      action:
        newStatus === "VALIDATED"
          ? AuditActions.ADHESION_VALIDATE ?? "adhesion.validate"
          : newStatus === "REJECTED"
            ? AuditActions.ADHESION_REJECT ?? "adhesion.reject"
            : AuditActions.ADHESION_CANCEL ?? "adhesion.cancel",
      resource: "adhesion",
      resourceId: id,
      details: { previousStatus: adhesion.status, newStatus, reason },
    })

    logger.info(
      { adhesionId: id, action, newStatus, userId: session.id },
      `Adhesion ${action}`
    )

    return NextResponse.json({
      id: updated.id,
      status: updated.status,
      validatedAt: updated.validatedAt,
      cancelledAt: updated.cancelledAt,
    })
  }
)
