import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiHandler } from "@/lib/api-handler"
import { checkRateLimit, RATE_LIMITS, getClientId } from "@/lib/rateLimit"

export const GET = apiHandler(
  { roles: ["ADMIN", "MANAGER"] },
  async (request, { session }) => {
    // Rate limiting (export preset: 5/min)
    const clientId = getClientId(request)
    const rl = checkRateLimit(`export:${clientId}`, RATE_LIMITS.export)
    if (!rl.allowed) {
      return NextResponse.json({ error: "Trop de requêtes." }, { status: 429 })
    }

    const where: Record<string, unknown> = {}
    const { searchParams } = new URL(request.url)
    const preview = searchParams.get("preview") === "1"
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

    return new NextResponse("\uFEFF" + csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `${preview ? "inline" : "attachment"}; filename="campaigns-export-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    })
  }
)
