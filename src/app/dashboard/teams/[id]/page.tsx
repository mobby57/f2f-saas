import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import { revalidatePath } from "next/cache"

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

  // Available FIELD users not already in this team
  const availableUsers = (session.role === "ADMIN" || session.role === "MANAGER")
    ? await prisma.user.findMany({
        where: {
          role: "FIELD",
          OR: [{ teamId: null }, { teamId: { not: id } }],
        },
        orderBy: { name: "asc" },
      })
    : []

  const canManage = session.role === "ADMIN" || session.role === "MANAGER"
  const isFull = team.members.length >= team.capacity

  async function addMember(formData: FormData) {
    "use server"

    const userId = formData.get("userId") as string
    const teamId = formData.get("teamId") as string
    if (!userId || !teamId) return

    const currentTeam = await prisma.team.findUnique({
      where: { id: teamId },
      include: { _count: { select: { members: true } } },
    })

    if (!currentTeam) return
    if (currentTeam._count.members >= currentTeam.capacity) {
      throw new Error(`Équipe complète — capacité maximale atteinte (${currentTeam.capacity} membres)`)
    }

    await prisma.user.update({
      where: { id: userId },
      data: { teamId },
    })

    revalidatePath(`/dashboard/teams/${teamId}`)
  }

  async function removeMember(formData: FormData) {
    "use server"

    const userId = formData.get("userId") as string
    const teamId = formData.get("teamId") as string
    if (!userId || !teamId) return

    await prisma.user.update({
      where: { id: userId },
      data: { teamId: null },
    })

    revalidatePath(`/dashboard/teams/${teamId}`)
  }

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
            Organisation : {team.organization.name} · {team.members.length}/{team.capacity} membre{team.members.length > 1 ? "s" : ""}
          </p>
        </div>
        {canManage && (
          <Link
            href={`/dashboard/teams/${team.id}/edit`}
            className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Modifier
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <KpiCard label="Membres" value={`${team.members.length} / ${team.capacity}`} />
        <KpiCard
          label="Taux remplissage"
          value={`${Math.round((team.members.length / team.capacity) * 100)}%`}
        />
        <KpiCard label="Missions" value={team._count.missions} />
        <KpiCard
          label="Missions ce mois"
          value={team.missions.filter(
            (m) => new Date(m.date).getMonth() === new Date().getMonth()
          ).length}
        />
      </div>

      {/* Capacity warning */}
      {team.members.length >= team.capacity && (
        <div className="px-4 py-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">
          ⚠️ Équipe complète — capacité maximale atteinte ({team.capacity} membres)
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Members */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02] flex items-center justify-between">
            <h2 className="text-sm font-medium">Membres de l&apos;équipe</h2>
            <span className="text-xs text-slate-400">{team.members.length}/{team.capacity}</span>
          </div>

          {/* Add member form */}
          {canManage && !isFull && availableUsers.length > 0 && (
            <form action={addMember} className="px-4 py-3 border-b border-slate-100 flex gap-2">
              <input type="hidden" name="teamId" value={team.id} />
              <select
                name="userId"
                required
                className="flex-1 px-2 py-1.5 text-sm rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="">Ajouter un membre...</option>
                {availableUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.email})
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="px-3 py-1.5 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                Ajouter
              </button>
            </form>
          )}

          {canManage && isFull && (
            <div className="px-4 py-2 border-b border-slate-100 text-xs text-amber-600">
              Capacité atteinte — retirez un membre ou augmentez la capacité pour en ajouter.
            </div>
          )}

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
                  {canManage && (
                    <form action={removeMember}>
                      <input type="hidden" name="userId" value={member.id} />
                      <input type="hidden" name="teamId" value={team.id} />
                      <button
                        type="submit"
                        className="text-xs text-red-400 hover:text-red-600 transition-colors"
                        title="Retirer de l'équipe"
                      >
                        ✕
                      </button>
                    </form>
                  )}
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
