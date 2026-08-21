import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import PlanningBoard from "./planning-board"

export default async function PlanningPage() {
  const session = await getSession()
  if (!session) redirect("/login")
  if (session.role !== "ADMIN" && session.role !== "MANAGER") redirect("/dashboard")

  // Get 4 weeks of missions (2 past, 2 future)
  const now = new Date()
  const twoWeeksAgo = new Date(now)
  twoWeeksAgo.setDate(now.getDate() - 14)
  const twoWeeksAhead = new Date(now)
  twoWeeksAhead.setDate(now.getDate() + 14)

  const where: Record<string, unknown> = {
    date: { gte: twoWeeksAgo, lte: twoWeeksAhead },
  }

  // Tenant isolation for MANAGER
  if (session.role === "MANAGER" && session.organizationId) {
    where.campaign = { organizationId: session.organizationId }
  }

  const missions = await prisma.mission.findMany({
    where,
    orderBy: { date: "asc" },
    include: {
      team: { select: { id: true, name: true } },
      campaign: { select: { name: true } },
      _count: { select: { checkins: true } },
    },
  })

  // Get teams for filters
  const teamsWhere = session.role === "MANAGER" && session.organizationId
    ? { organizationId: session.organizationId }
    : {}

  const teams = await prisma.team.findMany({
    where: teamsWhere,
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  })

  // Transform missions for the client component
  const missionData = missions.map((m) => ({
    id: m.id,
    date: new Date(m.date).toISOString().split("T")[0],
    location: m.location,
    status: m.status,
    capacity: m.capacity,
    teamName: m.team.name,
    teamId: m.team.id,
    campaignName: m.campaign.name,
    checkinCount: m._count.checkins,
  }))

  // Build weeks structure
  const todayStr = now.toISOString().split("T")[0]
  const dayNames = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"]

  const weeks = Array.from({ length: 4 }, (_, w) => {
    const weekOffset = w - 2
    const weekStart = new Date(now)
    const dayOfWeek = now.getDay()
    weekStart.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1) + weekOffset * 7)
    weekStart.setHours(0, 0, 0, 0)

    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart)
      d.setDate(weekStart.getDate() + i)
      const dateStr = d.toISOString().split("T")[0]
      return {
        date: dateStr,
        label: dayNames[d.getDay()],
        dayNumber: d.getDate(),
        isToday: dateStr === todayStr,
        missions: missionData.filter((m) => m.date === dateStr),
      }
    })

    return {
      label: `Semaine du ${weekStart.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}`,
      days,
    }
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Planning</h1>
          <p className="text-sm text-gray-500 mt-1">
            Glissez-déposez les missions pour reprogrammer • {missions.length} missions affichées
          </p>
        </div>
        <Link
          href="/dashboard/missions/new"
          className="px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          + Nouvelle mission
        </Link>
      </div>

      <PlanningBoard initialWeeks={weeks} teams={teams} />
    </div>
  )
}
