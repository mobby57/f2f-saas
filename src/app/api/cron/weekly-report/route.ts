import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendClientWeeklyReport } from "@/lib/email"

/**
 * GET /api/cron/weekly-report
 * 
 * Envoi hebdomadaire (chaque lundi 9h) :
 * Rapport aux clients ONG avec KPI de la semaine
 * 
 * Sécurisé par CRON_SECRET
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization")
  const cronSecret = process.env.CRON_SECRET

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  // Période : 7 derniers jours
  const now = new Date()
  const weekAgo = new Date(now)
  weekAgo.setDate(weekAgo.getDate() - 7)

  let emailsSent = 0

  try {
    // Clients ONG
    const clients = await prisma.user.findMany({
      where: { role: "CLIENT" },
      select: { id: true, name: true, email: true },
    })

    for (const client of clients) {
      // Campagnes du client
      const campaigns = await prisma.campaign.findMany({
        where: { client: client.name },
        include: {
          adhesions: {
            select: { status: true, monthlyAmount: true, validatedAt: true, oneMonthOk: true },
          },
        },
      })

      if (campaigns.length === 0) continue

      for (const campaign of campaigns) {
        const allAdhesions = campaign.adhesions
        const weekAdhesions = allAdhesions.filter(
          (a) => a.validatedAt && new Date(a.validatedAt) >= weekAgo && a.status === "VALIDATED"
        ).length

        const totalActive = allAdhesions.filter((a) => a.status === "VALIDATED").length
        const cancelled = allAdhesions.filter((a) => a.status === "CANCELLED").length
        const attritionRate = allAdhesions.length > 0
          ? Math.round((cancelled / allAdhesions.length) * 100)
          : 0

        const checkedOneMonth = allAdhesions.filter((a) => a.oneMonthOk !== null).length
        const retainedOneMonth = allAdhesions.filter((a) => a.oneMonthOk === true).length
        const retentionJ30 = checkedOneMonth > 0
          ? Math.round((retainedOneMonth / checkedOneMonth) * 100)
          : 100

        const weekRevenue = totalActive * (allAdhesions[0]?.monthlyAmount ?? 0)

        const result = await sendClientWeeklyReport(client.email, client.name, {
          campaignName: campaign.name,
          weekAdhesions,
          totalAdhesions: totalActive,
          attritionRate,
          weekRevenue,
          retentionJ30,
        })

        if (result.success) emailsSent++
      }
    }

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      emailsSent,
    })
  } catch (error) {
    console.error("[Weekly report cron] Error:", error)
    return NextResponse.json({ error: "Erreur envoi rapports" }, { status: 500 })
  }
}
