import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { checkRateLimit, RATE_LIMITS, getClientId } from "@/lib/rateLimit"

/**
 * GET /api/export/campaigns — Export campaigns as CSV
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || !["ADMIN", "MANAGER"].includes(session.role)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const clientId = getClientId(request)
  const rl = checkRateLimit(`export:${clientId}`, RATE_LIMITS.export)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de requêtes." },
      { status: 429 }
    )
  }

  const where: Record<string, unknown> = {}
  if (session.role !== "ADMIN" && session.organizationId) {
    where.organizationId = session.organizationId
  }

  const campaigns = await prisma.campaign.findMany({
    where,
    include: {
      organization: { select: { name: true } },
      _count: { select: { adhesions: true, missions: true } },
    },
    orderBy: { startDate: "desc" },
  })

  const headers = ["ID", "Nom", "Client", "Organisation", "Budget", "Statut", "Début", "Fin", "Adhésions", "Missions"]

  const rows = campaigns.map((c) => [
    c.id,
    c.name,
    c.client,
    c.organization?.name || "",
    c.budget,
    c.status,
    new Date(c.startDate).toISOString().split("T")[0],
    c.endDate ? new Date(c.endDate).toISOString().split("T")[0] : "",
    c._count.adhesions,
    c._count.missions,
  ])

  const csv = [
    headers.join(";"),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";")
    ),
  ].join("\n")

  const bom = "\uFEFF"

  return new NextResponse(bom + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="campaigns-export-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  })
}
