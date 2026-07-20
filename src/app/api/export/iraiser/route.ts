import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiHandler } from "@/lib/api-handler"

export const GET = apiHandler(
  { roles: ["ADMIN", "MANAGER"] },
  async (request, { session }) => {
    const { searchParams } = new URL(request.url)
    const campaignId = searchParams.get("campaignId")
    const onlyValidated = searchParams.get("validated") !== "false"
    const preview = searchParams.get("preview") === "1"

    const where: Record<string, unknown> = {}
    if (campaignId) where.campaignId = campaignId
    if (onlyValidated) where.status = "VALIDATED"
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

    const headers = [
      "Civilite", "Prenom", "Nom", "Email", "Telephone", "Adresse",
      "Montant", "Frequence", "IBAN", "Date_Signature", "Source",
      "Campagne", "Recruteur", "Score_Qualite", "Statut_1M", "Statut_3M", "Statut_6M", "Statut_12M",
    ]

    const rows = adhesions.map((a) => {
      const milestones = [a.oneMonthOk, a.threeMonthOk, a.sixMonthOk, a.twelveMonthOk]
      const passed = milestones.filter((m) => m === true).length
      const score = (passed / 4 * 100).toFixed(0)

      return [
        "", a.donorFirstName, a.donorLastName, a.donorEmail,
        a.donorPhone || "", a.donorAddress || "",
        a.monthlyAmount.toFixed(2), "Mensuel", a.iban,
        a.validatedAt ? new Date(a.validatedAt).toISOString().split("T")[0] : "",
        "F2F Terrain", a.campaign.name, a.recruiter.name, `${score}%`,
        a.oneMonthOk === null ? "" : a.oneMonthOk ? "OK" : "KO",
        a.threeMonthOk === null ? "" : a.threeMonthOk ? "OK" : "KO",
        a.sixMonthOk === null ? "" : a.sixMonthOk ? "OK" : "KO",
        a.twelveMonthOk === null ? "" : a.twelveMonthOk ? "OK" : "KO",
      ]
    })

    const csv = [
      headers.join(";"),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";")),
    ].join("\n")

    return new NextResponse("\uFEFF" + csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `${preview ? "inline" : "attachment"}; filename="iraiser-import-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    })
  }
)
