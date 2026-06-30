import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendMissionReminder } from "@/lib/email"

/**
 * GET /api/cron/mission-reminders
 * 
 * Envoi quotidien (18h) :
 * Rappel aux recruteurs ayant une mission le lendemain
 * 
 * Sécurisé par CRON_SECRET
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization")
  const cronSecret = process.env.CRON_SECRET

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  // Demain
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  tomorrow.setHours(0, 0, 0, 0)
  const dayAfter = new Date(tomorrow)
  dayAfter.setDate(dayAfter.getDate() + 1)

  let emailsSent = 0

  try {
    const missions = await prisma.mission.findMany({
      where: {
        date: { gte: tomorrow, lt: dayAfter },
        status: "PLANNED",
      },
      include: {
        team: {
          include: {
            members: { select: { id: true, name: true, email: true } },
          },
        },
        campaign: { select: { name: true } },
      },
    })

    for (const mission of missions) {
      for (const member of mission.team.members) {
        const result = await sendMissionReminder(
          member.email,
          member.name,
          new Date(mission.date).toLocaleDateString("fr-FR", {
            weekday: "long",
            day: "numeric",
            month: "long",
          }),
          mission.location,
          mission.campaign.name
        )

        if (result.success) emailsSent++
      }
    }

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      missionsFound: missions.length,
      emailsSent,
    })
  } catch (error) {
    console.error("[Mission reminders cron] Error:", error)
    return NextResponse.json({ error: "Erreur envoi rappels" }, { status: 500 })
  }
}
