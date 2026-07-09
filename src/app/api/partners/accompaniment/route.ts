import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"

// GET /api/partners/accompaniment — Vue globale accompagnement (ADMIN)
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const plans = await prisma.accompanimentPlan.findMany({
    include: {
      organization: { select: { id: true, name: true, email: true } },
      steps: { orderBy: { order: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  })

  // Calculer la progression
  const enriched = plans.map((plan) => {
    const total = plan.steps.length
    const done = plan.steps.filter((s) => s.status === "DONE").length
    const inProgress = plan.steps.filter((s) => s.status === "IN_PROGRESS").length

    return {
      ...plan,
      overallProgress: total > 0 ? Math.round((done / total) * 100) : 0,
      stats: { total, done, inProgress, remaining: total - done - inProgress },
    }
  })

  return NextResponse.json(enriched)
}
