import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateProjectTransparency, generateMarketInsights, evaluatePartnerAutonomy } from "@/lib/transparency.service"

/**
 * GET /api/transparency — Rapports de transparence tri-partite
 * 
 * Params :
 * - action=project&contractId=xxx → rapport projet (ONG/PME/Admin)
 * - action=insights → market insights agrégés
 * - action=autonomy&orgId=xxx → score autonomie PME
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const action = searchParams.get("action") || "insights"

  switch (action) {
    case "project": {
      const contractId = searchParams.get("contractId")
      if (!contractId) return NextResponse.json({ error: "contractId requis" }, { status: 400 })

      // Tenant isolation: verify the caller has access to this contract
      if (session.role !== "ADMIN") {
        const assignment = await prisma.contractAssignment.findFirst({
          where: { contractId, organizationId: session.organizationId! },
        })
        if (!assignment) {
          return NextResponse.json({ error: "Accès refusé à ce contrat" }, { status: 403 })
        }
      }

      // Déterminer la perspective selon le rôle
      const perspective = session.role === "CLIENT" ? "ONG"
        : session.role === "MANAGER" ? "PARTNER"
        : "ORCHESTRATOR"

      const report = await generateProjectTransparency(
        contractId,
        perspective,
        session.organizationId || undefined
      )

      return NextResponse.json(report)
    }

    case "insights": {
      if (!["ADMIN", "MANAGER"].includes(session.role)) {
        return NextResponse.json({ error: "Accès réservé ADMIN/MANAGER" }, { status: 403 })
      }
      const insights = await generateMarketInsights()
      return NextResponse.json({ insights, count: insights.length })
    }

    case "autonomy": {
      const orgId = searchParams.get("orgId") || session.organizationId
      if (!orgId) return NextResponse.json({ error: "orgId requis" }, { status: 400 })

      // Seul l'admin ou le manager de cette org peut voir
      if (session.role !== "ADMIN" && session.organizationId !== orgId) {
        return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
      }

      const autonomy = await evaluatePartnerAutonomy(orgId)
      return NextResponse.json(autonomy)
    }

    default:
      return NextResponse.json({ error: "Action inconnue" }, { status: 400 })
  }
}
