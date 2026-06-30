import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"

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

  const missions = await prisma.mission.findMany({
    where: { date: { gte: twoWeeksAgo, lte: twoWeeksAhead } },
    orderBy: { date: "asc" },
    include: {
      team: { select: { name: true, members: { select: { id: true } } } },
      campaign: { select: { name: true } },
      _count: { select: { checkins: true } },
    },
  })

  // Group by week then by day
  const weeks: { label: string; days: { date: Date; missions: typeof missions }[] }[] = []
  for (let w = -2; w <= 1; w++) {
    const weekStart = new Date(now)
    const dayOfWeek = now.getDay()
    weekStart.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1) + w * 7)
    weekStart.setHours(0, 0, 0, 0)

    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart)
      d.setDate(weekStart.getDate() + i)
      const dayStr = d.toISOString().split("T")[0]
      return {
        date: d,
        missions: missions.filter(
          (m) => new Date(m.date).toISOString().split("T")[0] === dayStr
        ),
      }
    })

    weeks.push({
      label: `Semaine du ${weekStart.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}`,
      days,
    })
  }

  const todayStr = now.toISOString().split("T")[0]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Planning</h1>
          <p className="text-sm text-gray-400 mt-1">Vue calendrier des missions terrain</p>
        </div>
        <Link
          href="/dashboard/missions/new"
          className="px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          + Mission
        </Link>
      </div>

      {/* Calendar grid */}
      <div className="space-y-4">
        {weeks.map((week, wi) => (
          <div key={wi} className="border border-white/10 rounded-xl overflow-hidden">
            <div className="px-4 py-2 border-b border-white/10 bg-white/[0.02]">
              <p className="text-xs font-medium text-gray-400">{week.label}</p>
            </div>
            <div className="grid grid-cols-7 divide-x divide-white/5">
              {week.days.map((day) => {
                const isToday = day.date.toISOString().split("T")[0] === todayStr
                const dayLabel = day.date.toLocaleDateString("fr-FR", { weekday: "short" })
                return (
                  <div
                    key={day.date.toISOString()}
                    className={`p-2 min-h-[100px] ${isToday ? "bg-blue-500/5" : ""}`}
                  >
                    <div className="text-center mb-2">
                      <p className={`text-[10px] uppercase ${isToday ? "text-blue-400" : "text-gray-500"}`}>
                        {dayLabel}
                      </p>
                      <p className={`text-sm font-bold ${isToday ? "text-blue-400" : ""}`}>
                        {day.date.getDate()}
                      </p>
                    </div>
                    <div className="space-y-1">
                      {day.missions.map((m) => (
                        <Link
                          key={m.id}
                          href={`/dashboard/missions/${m.id}`}
                          className={`block p-1 rounded text-[10px] border transition-colors ${
                            m.status === "COMPLETED"
                              ? "bg-green-500/10 border-green-500/20 text-green-400"
                              : m.status === "IN_PROGRESS"
                              ? "bg-blue-500/10 border-blue-500/20 text-blue-400"
                              : "bg-white/[0.03] border-white/5 text-gray-300 hover:border-blue-500/30"
                          }`}
                        >
                          <p className="font-medium truncate">{m.location}</p>
                          <p className="text-gray-500 truncate">{m.team.name}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
