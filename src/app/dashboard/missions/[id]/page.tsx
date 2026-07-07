import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"

export default async function MissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getSession()
  if (!session) redirect("/login")

  const { id } = await params

  const mission = await prisma.mission.findUnique({
    where: { id },
    include: {
      team: {
        include: { members: { select: { id: true, name: true, email: true } } },
      },
      campaign: { select: { name: true, client: true } },
      checkins: {
        include: { user: { select: { name: true } } },
        orderBy: { checkInAt: "asc" },
      },
    },
  })

  if (!mission) notFound()

  const isManager = session.role === "ADMIN" || session.role === "MANAGER"

  async function updateStatus(formData: FormData) {
    "use server"

    const newStatus = formData.get("status") as string
    if (!newStatus) return

    await prisma.mission.update({
      where: { id },
      data: { status: newStatus as "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" },
    })

    redirect(`/dashboard/missions/${id}`)
  }

  async function checkin(_formData: FormData) {
    "use server"

    const currentSession = await getSession()
    if (!currentSession) return

    // Enforce mission capacity
    const currentMission = await prisma.mission.findUnique({
      where: { id },
      include: { _count: { select: { checkins: true } } },
    })

    if (!currentMission) return
    if (currentMission._count.checkins >= currentMission.capacity) {
      throw new Error(`Mission complète — capacité maximale atteinte (${currentMission.capacity} collecteurs)`)
    }

    await prisma.checkin.create({
      data: {
        userId: currentSession.id,
        missionId: id,
        checkInAt: new Date(),
      },
    })

    redirect(`/dashboard/missions/${id}`)
  }

  async function checkout(_formData: FormData) {
    "use server"

    const currentSession = await getSession()
    if (!currentSession) return

    const existingCheckin = await prisma.checkin.findFirst({
      where: {
        userId: currentSession.id,
        missionId: id,
        checkOutAt: null,
      },
      orderBy: { checkInAt: "desc" },
    })

    if (existingCheckin) {
      await prisma.checkin.update({
        where: { id: existingCheckin.id },
        data: { checkOutAt: new Date() },
      })
    }

    redirect(`/dashboard/missions/${id}`)
  }

  // Check if current user has an active checkin
  const userActiveCheckin = mission.checkins.find(
    (c) => c.user.name === session.name && !c.checkOutAt
  )
  const missionFull = mission.checkins.length >= mission.capacity

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/dashboard/missions" className="hover:text-slate-900 transition-colors">
          Missions
        </Link>
        <span>/</span>
        <span className="text-slate-800">{mission.location}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{mission.location}</h1>
          <p className="text-sm text-slate-500 mt-1">
            {new Date(mission.date).toLocaleDateString("fr-FR", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isManager && (
            <Link
              href={`/dashboard/missions/${mission.id}/edit`}
              className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Modifier
            </Link>
          )}
          <StatusBadge status={mission.status} />
        </div>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <InfoCard label="Équipe" value={mission.team.name} />
        <InfoCard label="Campagne" value={`${mission.campaign.name} (${mission.campaign.client})`} />
        <InfoCard label="Check-ins" value={`${mission.checkins.length} / ${mission.capacity}`} />
        <InfoCard
          label="Taux remplissage"
          value={`${Math.round((mission.checkins.length / mission.capacity) * 100)}%`}
        />
      </div>

      {/* Capacity warning */}
      {mission.checkins.length >= mission.capacity && (
        <div className="px-4 py-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">
          ⚠️ Mission complète — capacité maximale atteinte ({mission.capacity} collecteurs)
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        {/* Check-in / Check-out for field users */}
        {mission.status !== "CANCELLED" && mission.status !== "COMPLETED" && (
          <>
            {!userActiveCheckin ? (
              missionFull ? (
                <span className="px-4 py-2 rounded-lg bg-slate-100 text-sm text-slate-400 cursor-not-allowed">
                  Mission complète
                </span>
              ) : (
                <form action={checkin}>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-green-600 text-sm font-medium text-slate-800 hover:bg-green-700 transition-colors"
                  >
                    ✓ Check-in
                  </button>
                </form>
              )
            ) : (
              <form action={checkout}>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-orange-600 text-sm font-medium text-slate-800 hover:bg-orange-700 transition-colors"
                >
                  ✕ Check-out
                </button>
              </form>
            )}
          </>
        )}

        {/* Status change for managers */}
        {isManager && (
          <form action={updateStatus} className="flex gap-2">
            {mission.status === "PLANNED" && (
              <button
                type="submit"
                name="status"
                value="IN_PROGRESS"
                className="px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
              >
                ▶ Démarrer
              </button>
            )}
            {mission.status === "IN_PROGRESS" && (
              <button
                type="submit"
                name="status"
                value="COMPLETED"
                className="px-4 py-2 rounded-lg bg-green-600 text-sm font-medium text-slate-800 hover:bg-green-700 transition-colors"
              >
                ✓ Terminer
              </button>
            )}
            {mission.status !== "CANCELLED" && mission.status !== "COMPLETED" && (
              <button
                type="submit"
                name="status"
                value="CANCELLED"
                className="px-4 py-2 rounded-lg border border-red-500/30 text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
              >
                Annuler
              </button>
            )}
          </form>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Check-ins timeline */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02]">
            <h2 className="text-sm font-medium">Présences</h2>
          </div>
          {mission.checkins.length === 0 ? (
            <p className="p-4 text-sm text-slate-400">Aucun check-in enregistré</p>
          ) : (
            <div className="divide-y divide-white/5">
              {mission.checkins.map((checkin) => (
                <div key={checkin.id} className="px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-600/50 flex items-center justify-center text-xs font-bold">
                      {checkin.user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{checkin.user.name}</p>
                      <p className="text-xs text-slate-400">
                        Arrivée : {new Date(checkin.checkInAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    {checkin.checkOutAt ? (
                      <p className="text-xs text-green-400">
                        Parti : {new Date(checkin.checkOutAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    ) : (
                      <p className="text-xs text-blue-400">Sur place</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Team members expected */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02]">
            <h2 className="text-sm font-medium">
              Équipe attendue ({mission.team.members.length})
            </h2>
          </div>
          <div className="divide-y divide-white/5">
            {mission.team.members.map((member) => {
              const memberCheckin = mission.checkins.find(
                (c) => c.user.name === member.name
              )
              return (
                <div key={member.id} className="px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold">
                      {member.name.charAt(0)}
                    </div>
                    <p className="text-sm">{member.name}</p>
                  </div>
                  {memberCheckin ? (
                    <span className="text-xs text-green-400">✓ Présent</span>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-sm font-medium mt-1">{value}</p>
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
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs border ${styles[status] || styles.PLANNED}`}>
      {labels[status] || status}
    </span>
  )
}
