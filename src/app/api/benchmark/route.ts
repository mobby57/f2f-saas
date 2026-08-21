import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { checkRateLimitAsync, RATE_LIMITS, getClientId } from "@/lib/rateLimit"

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0
  const idx = Math.ceil((p / 100) * sorted.length) - 1
  return sorted[Math.max(0, idx)]
}

function computePercentiles(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b)
  return {
    p25: percentile(sorted, 25),
    p50: percentile(sorted, 50),
    p75: percentile(sorted, 75),
    p90: percentile(sorted, 90),
  }
}

export async function GET(request: NextRequest) {
  const ctx = await getTenantContext()
  if (!ctx) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  if (ctx.user.role === "FIELD") return NextResponse.json({ error: "Accès refusé" }, { status: 403 })

  const rl = await checkRateLimitAsync(getClientId(request), RATE_LIMITS.api)
  if (!rl.allowed) return NextResponse.json({ error: "Rate limit dépassé" }, { status: 429 })

  // Aggregate per org — anonymized (no org names/ids exposed)
  const orgs = await prisma.organization.findMany({ select: { id: true } })

  const stats = await Promise.all(
    orgs.map(async (org) => {
      const adhesions = await prisma.adhesion.findMany({
        where: { campaign: { organizationId: org.id } },
        select: { oneMonthOk: true, threeMonthOk: true, sixMonthOk: true, twelveMonthOk: true, createdAt: true },
      })

      if (adhesions.length < 5) return null // skip orgs with too few data points

      const total = adhesions.length
      const m1Rate = adhesions.filter((a) => a.oneMonthOk).length / total
      const m3Rate = adhesions.filter((a) => a.threeMonthOk).length / total
      const m6Rate = adhesions.filter((a) => a.sixMonthOk).length / total
      const m12Rate = adhesions.filter((a) => a.twelveMonthOk).length / total

      // Monthly volume: adhesions in last 30 days
      const since30 = new Date(Date.now() - 30 * 86_400_000)
      const monthlyVolume = adhesions.filter((a) => a.createdAt >= since30).length

      return { total, m1Rate, m3Rate, m6Rate, m12Rate, monthlyVolume }
    })
  )

  const valid = stats.filter(Boolean) as NonNullable<(typeof stats)[number]>[]

  if (valid.length < 3) {
    return NextResponse.json({ error: "Données insuffisantes pour le benchmark" }, { status: 422 })
  }

  // Your org's position (only if not admin viewing all)
  let yourStats = null
  if (!ctx.isAdmin && ctx.organizationId) {
    yourStats = valid[orgs.findIndex((o) => o.id === ctx.organizationId)] ?? null
  }

  return NextResponse.json({
    sampleSize: valid.length,
    retentionM1: computePercentiles(valid.map((v) => v.m1Rate)),
    retentionM3: computePercentiles(valid.map((v) => v.m3Rate)),
    retentionM6: computePercentiles(valid.map((v) => v.m6Rate)),
    retentionM12: computePercentiles(valid.map((v) => v.m12Rate)),
    monthlyVolume: computePercentiles(valid.map((v) => v.monthlyVolume)),
    yourStats,
    generatedAt: new Date().toISOString(),
  })
}
