import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { apiHandler } from "@/lib/api-handler"

const updateStepSchema = z.object({
  status: z.enum(["TODO", "IN_PROGRESS", "DONE", "SKIPPED"]),
})

const updatePlanSchema = z.object({
  phase: z.enum(["ONBOARDING", "TRAINING", "SUPERVISED", "AUTONOMOUS", "CERTIFIED"]).optional(),
  notes: z.string().optional(),
  targetDate: z.string().optional().transform((s) => (s ? new Date(s) : undefined)),
})

export const GET = apiHandler({ roles: ["ADMIN"] }, async (_request, { params }) => {
  const { id } = params

  const plan = await prisma.accompanimentPlan.findUnique({
    where: { id },
    include: {
      organization: { select: { id: true, name: true, email: true } },
      steps: { orderBy: { order: "asc" } },
    },
  })

  if (!plan) {
    return NextResponse.json({ error: "Plan introuvable" }, { status: 404 })
  }

  return NextResponse.json(plan)
})

export const PATCH = apiHandler({ roles: ["ADMIN"] }, async (request, { session, params }) => {
  const { id } = params
  const body = await request.json()

  // Mise à jour d'une étape spécifique
  if (body.stepId) {
    const parsed = updateStepSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const updateData: Record<string, unknown> = { status: parsed.data.status }
    if (parsed.data.status === "DONE") {
      updateData.completedAt = new Date()
      updateData.validatedBy = session.id
    }

    const step = await prisma.accompanimentStep.update({
      where: { id: body.stepId },
      data: updateData,
    })

    // Recalculer la progression globale
    const plan = await prisma.accompanimentPlan.findUnique({
      where: { id },
      include: { steps: true },
    })

    if (plan) {
      const total = plan.steps.length
      const done = plan.steps.filter((s) => s.status === "DONE").length
      await prisma.accompanimentPlan.update({
        where: { id },
        data: { overallProgress: total > 0 ? Math.round((done / total) * 100) : 0 },
      })
    }

    return NextResponse.json(step)
  }

  // Mise à jour du plan lui-même
  const parsed = updatePlanSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const updated = await prisma.accompanimentPlan.update({
    where: { id },
    data: parsed.data,
  })

  return NextResponse.json(updated)
})
