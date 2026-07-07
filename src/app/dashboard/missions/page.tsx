import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import Link from "next/link"
import { redirect } from "next/navigation"

export default async function MissionsPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  // Get current week bounds (Monday to Sunday)
  const now = new Date()
  const dayOfWeek = now.getDay()
  const monday = new Date(now)
  monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1))
  monday.setHours(0, 0, 0, 0)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)

  const [missions, weekMissions, stats] = await Promise.all([
    prisma.mission.findMany({
      orderBy: { date: "desc" },
      take: 50,
      include: {
        team: { select: { name: true } },
        campaign: { select: { name: true } },
        _count: { select: { checkins: true } },
      },
    }),
    prisma.mission.findMany({
      where: { date: { gte: monday, lte: sunday } },
      orderBy: { date: "asc" },
      include: {
        team: { select: { name: true, members: { select: { id: true } } } },
        campaign: { select: { name: true } },
        _count: { select: { checkins: true } },
      },
    }),
    prisma.mission.groupBy({
      by: ["status"],
      _count: true,
    }),
  ])

  const statusCounts = Object.fromEntries(
    stats.map((s) => [s.status, s._count])
  )

  // Group week missions by day
  const weekDays = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]
  const weekByDay = weekDays.map((label, i) => {
    const day = new Date(monday)
    day.setDate(monday.getDate() + i)
    const dayStr = day.toISOString().split("T")[0]
    return {
      label,
      date: day,
      dateStr: dayStr,
      missions: weekMissions.filter(
        (m) => new Date(m.date).toISOString().split("T")[0] === dayStr
      ),
    }
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Missions</h1>
          <p className="text-sm text-slate-500 mt-1">
            Planning terrain et suivi des sorties
          </p>
        </div>
        {(session.role === "ADMIN" || session.role === "MANAGER") && (
          <Link
            href="/dashboard/missions/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            + Nouvelle mission
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Cette semaine" value={weekMissions.length} />
        <StatCard label="Planifiées" value={statusCounts["PLANNED"] || 0} />
        <StatCard label="En cours" value={statusCounts["IN_PROGRESS"] || 0} color="text-blue-400" />
        <StatCard label="Terminées" value={statusCounts["COMPLETED"] || 0} color="text-green-400" />
      </div>

      {/* Weekly planning view */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02] flex items-center justify-between">
          <h2 className="text-sm font-medium">
            Semaine du {monday.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}
          </h2>
          <span className="text-xs text-slate-400">{weekMissions.length} missions</span>
        </div>

        <div className="grid grid-cols-7 divide-x divide-white/5 min-h-[200px]">
          {weekByDay.map((day) => {
            const isToday = day.dateStr === now.toISOString().split("T")[0]
            return (
              <div
                key={day.dateStr}
                className={`p-2 ${isToday ? "bg-blue-500/5" : ""}`}
              >
                <div className="text-center mb-2">
                  <p className={`text-xs font-medium ${isToday ? "text-blue-400" : "text-slate-500"}`}>
                    {day.label}
                  </p>
                  <p className={`text-sm font-bold ${isToday ? "text-blue-400" : ""}`}>
                    {day.date.getDate()}
                  </p>
                </div>
                <div className="space-y-1">
                  {day.missions.map((mission) => (
                    <Link
                      key={mission.id}
                      href={`/dashboard/missions/${mission.id}`}
                      className="block p-1.5 rounded-md bg-white border border-white/5 hover:border-blue-500/30 transition-colors"
                    >
                      <p className="text-[10px] font-medium truncate">{mission.location}</p>
                      <p className="text-[9px] text-slate-400 truncate">{mission.team.name}</p>
                      <MissionDot status={mission.status} />
                    </Link>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* All missions table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02]">
          <h2 className="text-sm font-medium">Toutes les missions</h2>
        </div>
        {missions.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-slate-500">Aucune mission planifiée</p>
            <p className="text-sm text-slate-400 mt-1">
              Créez votre première mission pour organiser le terrain
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-white/[0.02] border-b border-white/5">
              <tr>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Date</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Lieu</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Équipe</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Campagne</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Statut</th>
                <th className="text-right px-4 py-2 font-medium text-slate-500">Check-ins</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {missions.map((mission) => (
                <tr key={mission.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(mission.date).toLocaleDateString("fr-FR", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/dashboard/missions/${mission.id}`}
                      className="font-medium text-slate-800 hover:text-blue-400 transition-colors"
                    >
                      {mission.location}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{mission.team.name}</td>
                  <td className="px-4 py-3 text-slate-600">{mission.campaign.name}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={mission.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={`text-sm ${mission._count.checkins >= mission.capacity ? "text-amber-600 font-medium" : "text-slate-600"}`}>
                      {mission._count.checkins}/{mission.capacity}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, color }: { label: string; value: number; color?: string }) {
  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-xl font-bold mt-1 ${color || ""}`}>{value}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PLANNED: "bg-gray-500/10 text-slate-500 border-gray-500/20",
    IN_PROGRESS: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    COMPLETED: "bg-green-500/10 text-green-400 border-green-500/20",
    CANCELLED: "bg-red-500/10 text-red-400 border-red-500/20",
  }
  const labels: Record<string, string> = {
    PLANNED: "Planifiée",
    IN_PROGRESS: "En cours",
    COMPLETED: "Terminée",
    CANCELLED: "Annulée",
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs border ${styles[status] || styles.PLANNED}`}>
      {labels[status] || status}
    </span>
  )
}

function MissionDot({ status }: { status: string }) {
  const colors: Record<string, string> = {
    PLANNED: "bg-gray-400",
    IN_PROGRESS: "bg-blue-400",
    COMPLETED: "bg-green-400",
    CANCELLED: "bg-red-400",
  }
  return <div className={`w-1.5 h-1.5 rounded-full mt-1 ${colors[status] || "bg-gray-400"}`} />
}
