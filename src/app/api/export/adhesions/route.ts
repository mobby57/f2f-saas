import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { checkRateLimit, RATE_LIMITS, getClientId } from "@/lib/rateLimit"
import { audit, auditFromRequest, AuditActions } from "@/lib/audit"
import { logger } from "@/lib/logger"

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
  const preview = searchParams.get("preview") === "1"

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

  // Generate CSV — include custom fields
  // Collect all unique custom field keys across adhesions
  const allCustomKeys = new Set<string>()
  const parsedCustomFields: Record<string, Record<string, unknown>> = {}

  for (const a of adhesions) {
    if (a.customFields) {
      try {
        const parsed = JSON.parse(a.customFields) as Record<string, unknown>
        parsedCustomFields[a.id] = parsed
        Object.keys(parsed).forEach((k) => allCustomKeys.add(k))
      } catch {
        // JSON invalide, on ignore
      }
    }
  }

  const customKeysArray = Array.from(allCustomKeys)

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
    ...customKeysArray,
  ]

  const rows = adhesions.map((a) => {
    const custom = parsedCustomFields[a.id] || {}
    return [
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
      ...customKeysArray.map((k) => String(custom[k] ?? "")),
    ]
  })

  const csv = [
    headers.join(";"),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";")
    ),
  ].join("\n")

  // BOM for Excel UTF-8 compatibility
  const bom = "\uFEFF"
  const csvWithBom = bom + csv

  // Audit the export
  const ctx = auditFromRequest(request, session)
  await audit(ctx, {
    action: AuditActions.EXPORT_CSV,
    resource: "adhesion",
    details: {
      count: adhesions.length,
      filters: { campaignId, status },
      customFieldsIncluded: customKeysArray.length,
    },
  })
  logger.info({ userId: session.id, count: adhesions.length, campaignId, status }, "CSV export generated")

  return new NextResponse(csvWithBom, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `${preview ? "inline" : "attachment"}; filename="adhesions-export-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  })
}
