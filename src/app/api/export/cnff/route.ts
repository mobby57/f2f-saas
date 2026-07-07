import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getTenantContext, tenantWhereByCampaign } from "@/lib/tenant"

/**
 * GET /api/export/cnff — Export CSV pour déclaration CNFF
 * Query: ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD&campaignId=xxx (optional)
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const ctx = await getTenantContext()
  if (!ctx) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const startDate = searchParams.get("startDate")
  const endDate = searchParams.get("endDate")
  const campaignId = searchParams.get("campaignId")

  if (!startDate || !endDate) {
    return NextResponse.json(
      { error: "Les paramètres startDate et endDate sont requis" },
      { status: 400 }
    )
  }

  // Build tenant-scoped where clause for missions (related through campaign)
  const where: Record<string, unknown> = {
    date: {
      gte: new Date(startDate),
      lte: new Date(endDate),
    },
    ...tenantWhereByCampaign(ctx),
  }

  if (campaignId) {
    where.campaignId = campaignId
  }

  const missions = await prisma.mission.findMany({
    where,
    include: {
      checkins: {
        select: {
          checkInAt: true,
          checkOutAt: true,
          userId: true,
        },
      },
      campaign: {
        select: {
          name: true,
          organizationId: true,
          organization: { select: { name: true } },
        },
      },
    },
    orderBy: { date: "asc" },
  })

  // CSV headers
  const headers = [
    "Agence",
    "Semaine",
    "Zone",
    "Ville",
    "Canal",
    "Heures_Recrutement",
    "Nb_Recruteurs",
    "Nb_PA",
    "Taux_Horaire",
  ]

  if (missions.length === 0) {
    const bom = "\uFEFF"
    return new NextResponse(bom + headers.join(";"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="cnff-export-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    })
  }

  // Count adhesions per mission (by campaign + date)
  const adhesionCounts = await Promise.all(
    missions.map((mission) =>
      prisma.adhesion.count({
        where: {
          campaignId: mission.campaignId,
          createdAt: {
            gte: new Date(new Date(mission.date).setHours(0, 0, 0, 0)),
            lt: new Date(new Date(mission.date).setHours(23, 59, 59, 999)),
          },
        },
      })
    )
  )

  const rows = missions.map((mission, index) => {
    const checkins = mission.checkins

    // Calculate total recruitment hours from checkin/checkout pairs
    const hours = checkins.reduce((total, c) => {
      if (!c.checkOutAt) return total
      return total + (new Date(c.checkOutAt).getTime() - new Date(c.checkInAt).getTime()) / 3600000
    }, 0)

    // Count unique recruiters
    const uniqueRecruiters = new Set(checkins.map((c) => c.userId)).size

    // Adhesion count for this mission
    const nbAdhesions = adhesionCounts[index]

    // Week number calculation
    const weekNum = Math.ceil(
      (((new Date(mission.date).getTime() - new Date(new Date(mission.date).getFullYear(), 0, 1).getTime()) / 86400000) + 1) / 7
    )

    // Taux horaire (adhesions per hour)
    const tauxHoraire = hours > 0 ? (nbAdhesions / hours) : 0

    const orgName = mission.campaign.organization?.name || "N/A"

    return [
      orgName,
      weekNum,
      mission.region || "Non renseigné",
      mission.location,
      mission.missionType,
      hours.toFixed(2),
      uniqueRecruiters,
      nbAdhesions,
      tauxHoraire.toFixed(2),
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

  return new NextResponse(csvWithBom, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="cnff-export-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  })
}
