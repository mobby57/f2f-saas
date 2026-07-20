import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiHandler } from "@/lib/api-handler"
import { getTenantContext, tenantWhereByCampaign } from "@/lib/tenant"
import type { Prisma } from "@prisma/client"

export const GET = apiHandler(
  { roles: ["ADMIN", "MANAGER"] },
  async (request) => {
    const ctx = await getTenantContext()
    if (!ctx) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const campaignId = searchParams.get("campaignId")
    const preview = searchParams.get("preview") === "1"

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: "Les paramètres startDate et endDate sont requis" },
        { status: 400 }
      )
    }

    const where: Prisma.MissionWhereInput = {
      date: { gte: new Date(startDate), lte: new Date(endDate) },
      ...tenantWhereByCampaign(ctx),
    }
    if (campaignId) where.campaignId = campaignId

    const missions = await prisma.mission.findMany({
      where,
      include: {
        checkins: { select: { checkInAt: true, checkOutAt: true, userId: true } },
        campaign: {
          select: { name: true, organizationId: true, organization: { select: { name: true } } },
        },
      },
      orderBy: { date: "asc" },
    })

    const headers = [
      "Agence", "Semaine", "Zone", "Ville", "Canal",
      "Heures_Recrutement", "Nb_Recruteurs", "Nb_PA", "Taux_Horaire",
    ]

    if (missions.length === 0) {
      return new NextResponse("\uFEFF" + headers.join(";"), {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `${preview ? "inline" : "attachment"}; filename="cnff-export-${new Date().toISOString().split("T")[0]}.csv"`,
        },
      })
    }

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
      const hours = checkins.reduce((total, c) => {
        if (!c.checkOutAt) return total
        return total + (new Date(c.checkOutAt).getTime() - new Date(c.checkInAt).getTime()) / 3600000
      }, 0)
      const uniqueRecruiters = new Set(checkins.map((c) => c.userId)).size
      const nbAdhesions = adhesionCounts[index]
      const weekNum = Math.ceil(
        (((new Date(mission.date).getTime() - new Date(new Date(mission.date).getFullYear(), 0, 1).getTime()) / 86400000) + 1) / 7
      )
      const tauxHoraire = hours > 0 ? (nbAdhesions / hours) : 0
      const orgName = mission.campaign.organization?.name || "N/A"

      return [
        orgName, weekNum, mission.region || "Non renseigné",
        mission.location, mission.missionType,
        hours.toFixed(2), uniqueRecruiters, nbAdhesions, tauxHoraire.toFixed(2),
      ]
    })

    const csv = [
      headers.join(";"),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";")),
    ].join("\n")

    return new NextResponse("\uFEFF" + csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `${preview ? "inline" : "attachment"}; filename="cnff-export-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    })
  }
)
