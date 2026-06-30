import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function MyMissionsPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const missions = await prisma.mission.findMany({
    where: {
      team: { members: { some: { id: session.id } } },
    },
    orderBy: { date: "asc" },
    include: {
      team: { select: { name: true } },
      campaign: { select: { name: true } },
      checkins: {
        where: { userId: session.id },
        select: { checkInAt: true, checkOutAt: true },
      },
      _count: { select: { checkins: true } },
    },
  })

  const upcoming = missions.filter(
    (m) => new Date(m.date) >= new Date() && m.status !== "CANCELLED"
  )
  const past = missions.filter(
    (m) => new Date(m.date) < new Date() || m.status === "COMPLETED"
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Mes missions</h1>
        <p className="text-sm text-slate-500 mt-1">
          Tes prochaines sorties terrain et historique
        </p>
      </div>

      {/* Upcoming */}
      <div>
        <h2 className="text-sm font-medium text-slate-600 mb-3">
          À venir ({upcoming.length})
        </h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-slate-400 p-4 border border-dashed border-slate-200 rounded-xl text-center">
            Aucune mission planifiée
          </p>
        ) : (
          <div className="space-y-3">
            {upcoming.map((mission) => (
              <Link
                key={mission.id}
                href={`/dashboard/missions/${mission.id}`}
                className="block p-4 rounded-xl border border-slate-200 bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{mission.location}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(mission.date).toLocaleDateString("fr-FR", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                      {" · "}
                      {mission.campaign.name}
                    </p>
                  </div>
                  <StatusBadge status={mission.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Past */}
      <div>
        <h2 className="text-sm font-medium text-slate-600 mb-3">
          Passées ({past.length})
        </h2>
        {past.length === 0 ? (
          <p className="text-sm text-slate-400">Aucun historique</p>
        ) : (
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-white/[0.02] border-b border-white/5">
                <tr>
                  <th className="text-left px-4 py-2 font-medium text-slate-500">Date</th>
                  <th className="text-left px-4 py-2 font-medium text-slate-500">Lieu</th>
                  <th className="text-left px-4 py-2 font-medium text-slate-500">Présence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {past.slice(0, 15).map((mission) => {
                  const myCheckin = mission.checkins[0]
                  return (
                    <tr key={mission.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 text-slate-600">
                        {new Date(mission.date).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "short",
                        })}
                      </td>
                      <td className="px-4 py-3">{mission.location}</td>
                      <td className="px-4 py-3">
                        {myCheckin ? (
                          <span className="text-green-400 text-xs">
                            ✓{" "}
                            {new Date(myCheckin.checkInAt).toLocaleTimeString("fr-FR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                            {myCheckin.checkOutAt &&
                              ` → ${new Date(myCheckin.checkOutAt).toLocaleTimeString("fr-FR", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}`}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs">— Absent</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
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
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs border ${styles[status] || styles.PLANNED}`}>
      {status}
    </span>
  )
}
