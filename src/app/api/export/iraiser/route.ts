import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"

/**
 * GET /api/export/iraiser — Export adhésions au format compatible iRaiser CRM
 *
 * Produit un CSV avec les colonnes attendues par l'import iRaiser :
 * - Civilité, Prénom, Nom, Email, Téléphone, Adresse
 * - Montant, Fréquence, IBAN
 * - Date signature, Source, Campagne
 * - Champs custom (quality score, recruiter)
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || !["ADMIN", "MANAGER"].includes(session.role)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const campaignId = searchParams.get("campaignId")
  const onlyValidated = searchParams.get("validated") !== "false"

  const where: Record<string, unknown> = {}
  if (campaignId) where.campaignId = campaignId
  if (onlyValidated) where.status = "VALIDATED"

  // Tenant scope
  if (session.role !== "ADMIN" && session.organizationId) {
    where.campaign = { organizationId: session.organizationId }
  }

  const adhesions = await prisma.adhesion.findMany({
    where,
    include: {
      campaign: { select: { name: true, client: true } },
      recruiter: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  // iRaiser-compatible CSV headers
  const headers = [
    "Civilite",
    "Prenom",
    "Nom",
    "Email",
    "Telephone",
    "Adresse",
    "Montant",
    "Frequence",
    "IBAN",
    "Date_Signature",
    "Source",
    "Campagne",
    "Recruteur",
    "Score_Qualite",
    "Statut_1M",
    "Statut_3M",
    "Statut_6M",
    "Statut_12M",
  ]

  const rows = adhesions.map((a) => {
    // Compute quality score
    const milestones = [a.oneMonthOk, a.threeMonthOk, a.sixMonthOk, a.twelveMonthOk]
    const passed = milestones.filter((m) => m === true).length
    const score = (passed / 4 * 100).toFixed(0)

    return [
      "", // Civilité — not collected in F2F Manager
      a.donorFirstName,
      a.donorLastName,
      a.donorEmail,
      a.donorPhone || "",
      a.donorAddress || "",
      a.monthlyAmount.toFixed(2),
      "Mensuel",
      a.iban,
      a.validatedAt ? new Date(a.validatedAt).toISOString().split("T")[0] : "",
      "F2F Terrain",
      a.campaign.name,
      a.recruiter.name,
      `${score}%`,
      a.oneMonthOk === null ? "" : a.oneMonthOk ? "OK" : "KO",
      a.threeMonthOk === null ? "" : a.threeMonthOk ? "OK" : "KO",
      a.sixMonthOk === null ? "" : a.sixMonthOk ? "OK" : "KO",
      a.twelveMonthOk === null ? "" : a.twelveMonthOk ? "OK" : "KO",
    ]
  })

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
      "Content-Disposition": `attachment; filename="iraiser-import-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  })
}
