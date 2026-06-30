import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { checkRateLimit, RATE_LIMITS, getClientId } from "@/lib/rateLimit"

/**
 * GET /api/export/adhesions — Export adhesions as CSV
 * Query: ?campaignId=xxx&status=VALIDATED
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || !["ADMIN", "MANAGER"].includes(session.role)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  // Rate limiting
  const clientId = getClientId(request)
  const rl = checkRateLimit(`export:${clientId}`, RATE_LIMITS.export)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de requêtes. Réessayez dans quelques secondes." },
      { status: 429, headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
    )
  }

  const { searchParams } = new URL(request.url)
  const campaignId = searchParams.get("campaignId")
  const status = searchParams.get("status")

  // Tenant-scoped query
  const where: Record<string, unknown> = {}
  if (campaignId) where.campaignId = campaignId
  if (status) where.status = status
  if (session.role !== "ADMIN" && session.organizationId) {
    where.campaign = { organizationId: session.organizationId }
  }

  const adhesions = await prisma.adhesion.findMany({
    where,
    include: {
      campaign: { select: { name: true } },
      recruiter: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  // Generate CSV
  const headers = [
    "ID",
    "Prénom",
    "Nom",
    "Email",
    "Téléphone",
    "Montant mensuel",
    "Statut",
    "Campagne",
    "Recruteur",
    "1M",
    "3M",
    "6M",
    "12M",
    "Date création",
  ]

  const rows = adhesions.map((a) => [
    a.id,
    a.donorFirstName,
    a.donorLastName,
    a.donorEmail,
    a.donorPhone || "",
    a.monthlyAmount,
    a.status,
    a.campaign.name,
    a.recruiter.name,
    a.oneMonthOk === null ? "" : a.oneMonthOk ? "OUI" : "NON",
    a.threeMonthOk === null ? "" : a.threeMonthOk ? "OUI" : "NON",
    a.sixMonthOk === null ? "" : a.sixMonthOk ? "OUI" : "NON",
    a.twelveMonthOk === null ? "" : a.twelveMonthOk ? "OUI" : "NON",
    new Date(a.createdAt).toISOString().split("T")[0],
  ])

  const csv = [
    headers.join(";"),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";")
    ),
  ].join("\n")

  // BOM for Excel UTF-8 compatibility
  const bom = "\uFEFF"
  const csvWithBom = bom + csv

  return new NextResponse(csvWithBom, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="adhesions-export-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  })
}
