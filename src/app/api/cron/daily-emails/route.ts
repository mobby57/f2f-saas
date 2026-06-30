import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendDailyPerformance, sendManagerDailySummary } from "@/lib/email"

/**
 * GET /api/cron/daily-emails
 * 
 * Envoi quotidien (19h) :
 * 1. Email performance à chaque recruteur actif
 * 2. Email résumé à chaque manager
 * 
 * Sécurisé par CRON_SECRET
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization")
  const cronSecret = process.env.CRON_SECRET

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  let recruiterEmailsSent = 0
  let managerEmailsSent = 0

  try {
    // 1. Emails recruteurs
    const recruiters = await prisma.user.findMany({
      where: { role: "FIELD" },
      select: { id: true, name: true, email: true },
    })

    for (const recruiter of recruiters) {
      const adhesions = await prisma.adhesion.findMany({
        where: {
          recruiterId: recruiter.id,
          createdAt: { gte: today, lt: tomorrow },
        },
        select: { status: true },
      })

      if (adhesions.length === 0) continue // Pas actif aujourd'hui

      const validated = adhesions.filter((a) => a.status === "VALIDATED").length
      const result = await sendDailyPerformance(recruiter.email, recruiter.name, {
        validated,
        total: adhesions.length,
        revenue: validated * 260,
      })

      if (result.success) recruiterEmailsSent++
    }

    // 2. Emails managers
    const teams = await prisma.team.findMany({
      include: {
        members: { select: { id: true, name: true } },
      },
    })

    // Récupérer les managers
    const managers = await prisma.user.findMany({
      where: { role: "MANAGER" },
      select: { id: true, name: true, email: true },
    })

    for (const manager of managers) {
      const managerTeams = teams.filter((t) => t.managerId === manager.id)
      if (managerTeams.length === 0) continue

      for (const team of managerTeams) {
        const memberIds = team.members.map((m) => m.id)
        const teamAdhesions = await prisma.adhesion.findMany({
          where: {
            recruiterId: { in: memberIds },
            createdAt: { gte: today, lt: tomorrow },
          },
          select: { status: true, recruiterId: true },
        })

        if (teamAdhesions.length === 0) continue

        const validated = teamAdhesions.filter((a) => a.status === "VALIDATED")
        const revenue = validated.length * 260

        // Top performer
        const perfMap = new Map<string, number>()
        for (const a of validated) {
          perfMap.set(a.recruiterId, (perfMap.get(a.recruiterId) ?? 0) + 1)
        }
        const topId = [...perfMap.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
        const topPerformer = team.members.find((m) => m.id === topId)?.name ?? "—"

        // Alertes
        const alerts: string[] = []
        for (const member of team.members) {
          const memberAdhesions = teamAdhesions.filter((a) => a.recruiterId === member.id)
          const memberValidated = memberAdhesions.filter((a) => a.status === "VALIDATED").length
          if (memberAdhesions.length >= 3 && memberValidated / memberAdhesions.length < 0.3) {
            alerts.push(`${member.name} — conversion faible (${Math.round((memberValidated / memberAdhesions.length) * 100)}%)`)
          }
        }

        const result = await sendManagerDailySummary(manager.email, manager.name, {
          teamName: team.name,
          totalValidated: validated.length,
          totalAdhesions: teamAdhesions.length,
          revenue,
          topPerformer,
          alerts,
        })

        if (result.success) managerEmailsSent++
      }
    }

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      recruiterEmailsSent,
      managerEmailsSent,
    })
  } catch (error) {
    console.error("[Daily emails cron] Error:", error)
    return NextResponse.json({ error: "Erreur envoi emails" }, { status: 500 })
  }
}
