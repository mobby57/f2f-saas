import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { getBillingStats } from "@/lib/billing"

/**
 * GET /api/invoices/stats?organizationId=xxx
 * Retourne les stats de facturation pour le dashboard admin
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || !["ADMIN", "MANAGER"].includes(session.role)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const organizationId = searchParams.get("organizationId")

  if (!organizationId) {
    return NextResponse.json({ error: "organizationId requis" }, { status: 400 })
  }

  // Tenant isolation: non-ADMIN can only access their own org stats
  if (session.role !== "ADMIN" && organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  try {
    const stats = await getBillingStats(organizationId)
    return NextResponse.json(stats)
  } catch {
    return NextResponse.json({ error: "Erreur stats" }, { status: 500 })
  }
}
