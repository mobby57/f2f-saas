import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiHandler } from "@/lib/api-handler"

export const GET = apiHandler({ roles: ["ADMIN"] }, async () => {
  const plans = await prisma.accompanimentPlan.findMany({
    include: {
      organization: { select: { id: true, name: true, email: true } },
      steps: { orderBy: { order: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  })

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
})
