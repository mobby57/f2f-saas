import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import Link from "next/link"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { SubmitButton } from "@/components/ui/SubmitButton"

export default async function MissionsPage() {
  const session = await getSession()
  if (!session) redirect("/login")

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
    prisma.mission.groupBy({ by: ["status"], _count: true }),
  ])

  const statusCounts = Object.fromEntries(stats.map((s) => [s.status, s._count]))

  const canAct = session.role === "ADMIN" || session.role === "MANAGER"

  async function completeMission(id: string) {
    "use server"
    await prisma.mission.update({ where: { id }, data: { status: "COMPLETED" } })
    revalidatePath("/dashboard/missions")
  }

  const weekDays = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]
  const weekByDay = weekDays.map((label, i) => {
    const day = new Date(monday)
    day.setDate(monday.getDate() + i)
    const dayStr = day.toISOString().split("T")[0]
    return {
      label,
      date: day,
      dateStr: dayStr,
      missions: weekMissions.filter((m) => new Date(m.date).toISOString().split("T")[0] === dayStr),
    }
  })

  const inProgress = missions.filter((m) => m.status === "IN_PROGRESS")

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Missions</h1>
          <p className="text-sm text-slate-500 mt-1">
            {inProgress.length > 0 ? (
              <span className="text-blue-600 font-medium">{inProgress.length} en cours maintenant</span>
            ) : (
              "Planning terrain et suivi des sorties"
            )}
          </p>
        </div>
        {canAct && (
          <Link href="/dashboard/missions/new" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors">
            + Nouvelle mission
          </Link>
        )}
      </div>

      {/* Missions en cours — action rapide */}
      {canAct && inProgress.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <p className="text-sm font-semibold text-blue-800 mb-3">{inProgress.length} mission{inProgress.length > 1 ? "s" : ""} en cours</p>
          <div className="space-y-2">
            {inProgress.map((m) => (
              <div key={m.id} className="flex items-center justify-between bg-white rounded-lg px-4 py-2.5 border border-blue-100">
                <div>
                  <p className="text-sm font-medium text-slate-800">{m.location}</p>
                  <p className="text-xs text-slate-500">{m.team.name} · {m._count.checkins} check-ins</p>
                </div>
                <div className="flex gap-2">
                  <Link href={`/dashboard/missions/${m.id}`} className="px-3 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50">
                    Détail
                  </Link>
                  <form action={completeMission.bind(null, m.id)}>
                    <SubmitButton pendingText="..." className="px-3 py-1 rounded-md bg-green-600 text-white text-xs font-medium hover:bg-green-700 transition-colors disabled:opacity-50">
                      ✓ Terminer
                    </SubmitButton>
                  </form>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Cette semaine" value={weekMissions.length} />
        <StatCard label="Planifiées" value={statusCounts["PLANNED"] || 0} />
        <StatCard label="En cours" value={statusCounts["IN_PROGRESS"] || 0} color="text-blue-600" />
        <StatCard label="Terminées" value={statusCounts["COMPLETED"] || 0} color="text-green-600" />
      </div>

      {/* Planning semaine */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">
            Semaine du {monday.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}
          </h2>
          <span className="text-xs text-slate-400">{weekMissions.length} missions</span>
        </div>
        <div className="grid grid-cols-7 divide-x divide-slate-100 min-h-[160px]">
          {weekByDay.map((day) => {
            const isToday = day.dateStr === now.toISOString().split("T")[0]
            return (
              <div key={day.dateStr} className={`p-2 ${isToday ? "bg-blue-50" : ""}`}>
                <div className="text-center mb-2">
                  <p className={`text-xs font-medium ${isToday ? "text-blue-600" : "text-slate-500"}`}>{day.label}</p>
                  <p className={`text-sm font-bold ${isToday ? "text-blue-600" : "text-slate-700"}`}>{day.date.getDate()}</p>
                </div>
                <div className="space-y-1">
                  {day.missions.map((mission) => (
                    <Link key={mission.id} href={`/dashboard/missions/${mission.id}`} className="block p-1.5 rounded-md bg-white border border-slate-200 hover:border-blue-400 transition-colors">
                      <p className="text-[10px] font-medium text-slate-700 truncate">{mission.location}</p>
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

      {/* Toutes les missions */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
          <h2 className="text-sm font-semibold text-slate-700">Toutes les missions</h2>
        </div>
        {missions.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-slate-500">Aucune mission planifiée</p>
            {canAct && (
              <Link href="/dashboard/missions/new" className="inline-block mt-3 text-sm text-blue-600 font-medium">
                Planifier la première →
              </Link>
            )}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Date</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Lieu</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Équipe</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Campagne</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Statut</th>
                <th className="text-right px-4 py-2 font-medium text-slate-500">Check-ins</th>
                {canAct && <th className="px-4 py-2" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {missions.map((mission) => (
                <tr key={mission.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(mission.date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/missions/${mission.id}`} className="font-medium text-slate-800 hover:text-blue-600 transition-colors">
                      {mission.location}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{mission.team.name}</td>
                  <td className="px-4 py-3 text-slate-600">{mission.campaign.name}</td>
                  <td className="px-4 py-3"><StatusBadge status={mission.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <span className={`text-sm ${mission._count.checkins >= mission.capacity ? "text-amber-600 font-medium" : "text-slate-600"}`}>
                      {mission._count.checkins}/{mission.capacity}
                    </span>
                  </td>
                  {canAct && (
                    <td className="px-4 py-3 text-right">
                      {mission.status === "IN_PROGRESS" && (
                        <form action={completeMission.bind(null, mission.id)}>
                          <SubmitButton pendingText="..." className="px-3 py-1 rounded-md bg-green-600 text-white text-xs font-medium hover:bg-green-700 transition-colors disabled:opacity-50">
                            ✓ Terminer
                          </SubmitButton>
                        </form>
                      )}
                      {mission.status === "PLANNED" && (
                        <Link href={`/dashboard/missions/${mission.id}`} className="text-xs text-slate-400 hover:text-blue-600">
                          Détail →
                        </Link>
                      )}
                    </td>
                  )}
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
      <p className={`text-xl font-bold mt-1 ${color || "text-slate-800"}`}>{value}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PLANNED: "bg-slate-100 text-slate-600 border-slate-200",
    IN_PROGRESS: "bg-blue-50 text-blue-700 border-blue-200",
    COMPLETED: "bg-green-50 text-green-700 border-green-200",
    CANCELLED: "bg-red-50 text-red-600 border-red-200",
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
    PLANNED: "bg-slate-400",
    IN_PROGRESS: "bg-blue-500",
    COMPLETED: "bg-green-500",
    CANCELLED: "bg-red-400",
  }
  return <div className={`w-1.5 h-1.5 rounded-full mt-1 ${colors[status] || "bg-slate-400"}`} />
}
