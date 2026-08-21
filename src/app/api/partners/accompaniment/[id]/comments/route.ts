import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { apiHandler } from "@/lib/api-handler"

const createSchema = z.object({
  body: z.string().min(1).max(2000),
})

export const GET = apiHandler({ roles: ["ADMIN", "MANAGER"] }, async (_req, { session, params }) => {
  // Verify the plan belongs to session's org (MANAGER isolation)
  if (session.role !== "ADMIN") {
    const plan = await prisma.accompanimentPlan.findUnique({
      where: { id: params.id },
      select: { organizationId: true },
    })
    if (!plan) {
      return NextResponse.json({ error: "Plan introuvable" }, { status: 404 })
    }
    if (plan.organizationId !== session.organizationId) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }
  }

  const comments = await prisma.planComment.findMany({
    where: { planId: params.id },
    orderBy: { createdAt: "asc" },
  })
  return NextResponse.json(comments)
})

export const POST = apiHandler({ roles: ["ADMIN", "MANAGER"] }, async (request, { session, params }) => {
  // Verify the plan belongs to session's org (MANAGER isolation)
  if (session.role !== "ADMIN") {
    const plan = await prisma.accompanimentPlan.findUnique({
      where: { id: params.id },
      select: { organizationId: true },
    })
    if (!plan) {
      return NextResponse.json({ error: "Plan introuvable" }, { status: 404 })
    }
    if (plan.organizationId !== session.organizationId) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }
  }

  const body = await request.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const comment = await prisma.planComment.create({
    data: {
      planId: params.id,
      authorId: session.id,
      authorName: session.email,
      authorRole: session.role,
      body: parsed.data.body,
    },
  })
  return NextResponse.json(comment, { status: 201 })
})
