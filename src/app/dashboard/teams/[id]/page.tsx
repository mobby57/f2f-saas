import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"

export default async function TeamDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getSession()
  if (!session) redirect("/login")

  const { id } = await params

  const team = await prisma.team.findUnique({
    where: { id },
    include: {
      organization: { select: { name: true } },
      members: {
        select: { id: true, name: true, email: true, role: true },
        orderBy: { name: "asc" },
      },
      missions: {
        orderBy: { date: "desc" },
        take: 5,
        include: { campaign: { select: { name: true } } },
      },
      _count: { select: { missions: true } },
    },
  })

  if (!team) notFound()

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/dashboard/teams" className="hover:text-slate-900 transition-colors">
          Équipes
        </Link>
        <span>/</span>
        <span className="text-slate-800">{team.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{team.name}</h1>
          <p className="text-sm text-slate-500 mt-1">
            Organisation : {team.organization.name} · {team.members.length} membre{team.members.length > 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <KpiCard label="Membres" value={team.members.length} />
        <KpiCard label="Missions" value={team._count.missions} />
        <KpiCard
          label="Missions ce mois"
          value={team.missions.filter(
            (m) => new Date(m.date).getMonth() === new Date().getMonth()
          ).length}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Members */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02]">
            <h2 className="text-sm font-medium">Membres de l&apos;équipe</h2>
          </div>
          {team.members.length === 0 ? (
            <p className="p-4 text-sm text-slate-400">Aucun membre affecté</p>
          ) : (
            <div className="divide-y divide-white/5">
              {team.members.map((member) => (
                <div key={member.id} className="px-4 py-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-600/50 flex items-center justify-center text-xs font-bold">
                    {member.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{member.name}</p>
                    <p className="text-xs text-slate-400">{member.email}</p>
                  </div>
                  <span className="text-xs text-slate-400 bg-slate-50 px-2 py-0.5 rounded">
                    {member.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Missions */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02]">
            <h2 className="text-sm font-medium">Dernières missions</h2>
          </div>
          {team.missions.length === 0 ? (
            <p className="p-4 text-sm text-slate-400">Aucune mission planifiée</p>
          ) : (
            <div className="divide-y divide-white/5">
              {team.missions.map((mission) => (
                <div key={mission.id} className="px-4 py-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{mission.location}</p>
                    <span className={`text-xs font-medium ${
                      mission.status === "COMPLETED" ? "text-green-400" :
                      mission.status === "IN_PROGRESS" ? "text-blue-400" :
                      "text-slate-500"
                    }`}>
                      {mission.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {new Date(mission.date).toLocaleDateString("fr-FR")} · {mission.campaign.name}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function KpiCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-lg font-bold mt-1">{String(value)}</p>
    </div>
  )
}
