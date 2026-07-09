import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { analyzeGeoPerformance } from "@/lib/geo-intelligence.service"

/**
 * GET /api/geo — Analyse géo-intelligence
 * 
 * Retourne : zones performantes/mortes, scoring horaire, recommandations
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || !["ADMIN", "MANAGER"].includes(session.role)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const orgId = session.role === "ADMIN" ? undefined : session.organizationId || undefined
  const report = await analyzeGeoPerformance(orgId)

  return NextResponse.json(report)
}
