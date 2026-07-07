import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import Link from "next/link"
import { redirect } from "next/navigation"

export default async function TeamsPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const teams = await prisma.team.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      members: { select: { id: true, name: true, role: true } },
      _count: { select: { missions: true } },
    },
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Équipes</h1>
          <p className="text-sm text-slate-500 mt-1">
            Gérez vos équipes terrain et leurs affectations
          </p>
        </div>
        {(session.role === "ADMIN" || session.role === "MANAGER") && (
          <Link
            href="/dashboard/teams/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            + Nouvelle équipe
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Équipes" value={teams.length} />
        <StatCard
          label="Collecteurs"
          value={teams.reduce((sum, t) => sum + t.members.length, 0)}
        />
        <StatCard
          label="Missions totales"
          value={teams.reduce((sum, t) => sum + t._count.missions, 0)}
        />
      </div>

      {/* Teams grid */}
      {teams.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teams.map((team) => (
            <Link
              key={team.id}
              href={`/dashboard/teams/${team.id}`}
              className="p-5 rounded-xl border border-slate-200 bg-white/[0.02] hover:bg-white/[0.04] transition-colors group"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold group-hover:text-blue-400 transition-colors">
                  {team.name}
                </h3>
                <span className="text-xs text-slate-400">
                  {team._count.missions} missions
                </span>
              </div>

              {/* Members */}
              <div className="space-y-2">
                {team.members.length === 0 ? (
                  <p className="text-xs text-slate-400">Aucun membre</p>
                ) : (
                  <>
                    <div className="flex -space-x-2">
                      {team.members.slice(0, 5).map((member) => (
                        <div
                          key={member.id}
                          className="w-7 h-7 rounded-full bg-blue-600/50 border-2 border-[var(--background)] flex items-center justify-center text-[10px] font-bold"
                          title={member.name}
                        >
                          {member.name.charAt(0)}
                        </div>
                      ))}
                      {team.members.length > 5 && (
                        <div className="w-7 h-7 rounded-full bg-slate-100 border-2 border-[var(--background)] flex items-center justify-center text-[10px] text-slate-500">
                          +{team.members.length - 5}
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      {team.members.length}/{team.capacity} membre{team.members.length > 1 ? "s" : ""}
                    </p>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                      <div
                        className={`h-full rounded-full transition-all ${
                          team.members.length >= team.capacity
                            ? "bg-amber-500"
                            : team.members.length >= team.capacity * 0.8
                            ? "bg-yellow-400"
                            : "bg-blue-500"
                        }`}
                        style={{ width: `${Math.min(100, (team.members.length / team.capacity) * 100)}%` }}
                      />
                    </div>
                  </>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-xl font-bold mt-1">{String(value)}</p>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-12 border border-dashed border-slate-200 rounded-xl">
      <p className="text-slate-500">Aucune équipe pour le moment</p>
      <p className="text-sm text-slate-400 mt-1">
        Créez votre première équipe pour organiser le terrain
      </p>
    </div>
  )
}
