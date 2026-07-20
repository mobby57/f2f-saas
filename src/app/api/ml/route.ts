import { NextRequest, NextResponse } from "next/server"
import { getTenantContext } from "@/lib/tenant"
import { checkRateLimitAsync, RATE_LIMITS, getClientId } from "@/lib/rateLimit"
import { predictAttrition, batchPredict } from "@/lib/mlPrediction"

export async function GET(request: NextRequest) {
  const ctx = await getTenantContext()
  if (!ctx) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })

  const rl = await checkRateLimitAsync(getClientId(request), RATE_LIMITS.api)
  if (!rl.allowed) return NextResponse.json({ error: "Rate limit dépassé" }, { status: 429 })

  const { searchParams } = new URL(request.url)
  const adhesionId = searchParams.get("adhesionId")
  const orgId = searchParams.get("orgId")

  if (adhesionId) {
    const result = await predictAttrition(adhesionId)
    return NextResponse.json(result)
  }

  if (orgId) {
    if (!ctx.isAdmin && ctx.organizationId !== orgId) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }
    const results = await batchPredict(orgId)
    return NextResponse.json({ data: results, count: results.length })
  }

  return NextResponse.json({ error: "adhesionId ou orgId requis" }, { status: 400 })
}
