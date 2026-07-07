import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"

export default async function EditMissionPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getSession()
  if (!session || (session.role !== "ADMIN" && session.role !== "MANAGER")) {
    redirect("/dashboard/missions")
  }

  const { id } = await params

  const [mission, teams, campaigns] = await Promise.all([
    prisma.mission.findUnique({
      where: { id },
      include: { _count: { select: { checkins: true } } },
    }),
    prisma.team.findMany({ orderBy: { name: "asc" } }),
    prisma.campaign.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
    }),
  ])

  if (!mission) notFound()

  async function updateMission(formData: FormData) {
    "use server"

    const date = formData.get("date") as string
    const location = formData.get("location") as string
    const teamId = formData.get("teamId") as string
    const campaignId = formData.get("campaignId") as string
    const capacityRaw = formData.get("capacity") as string

    if (!date || !location || !teamId || !campaignId) return

    const capacity = parseInt(capacityRaw, 10)
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new Error("Capacity must be a positive integer greater than zero")
    }

    // Cannot set capacity below current check-in count
    const current = await prisma.mission.findUnique({
      where: { id },
      include: { _count: { select: { checkins: true } } },
    })

    if (current && capacity < current._count.checkins) {
      throw new Error(
        `La capacité (${capacity}) ne peut pas être inférieure au nombre de check-ins actuels (${current._count.checkins})`
      )
    }

    await prisma.mission.update({
      where: { id },
      data: {
        date: new Date(date),
        location,
        teamId,
        campaignId,
        capacity,
      },
    })

    redirect(`/dashboard/missions/${id}`)
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/dashboard/missions" className="hover:text-slate-900 transition-colors">
          Missions
        </Link>
        <span>/</span>
        <Link href={`/dashboard/missions/${mission.id}`} className="hover:text-slate-900 transition-colors">
          {mission.location}
        </Link>
        <span>/</span>
        <span className="text-slate-800">Modifier</span>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Modifier la mission</h1>
        <p className="text-sm text-slate-500 mt-1">
          Modifiez les détails et la capacité de cette mission
        </p>
      </div>

      <form action={updateMission} className="space-y-6">
        {/* Date & Location */}
        <div className="space-y-4 p-6 rounded-xl border border-slate-200 bg-white/[0.02]">
          <h2 className="text-sm font-medium text-slate-600">Quand & Où</h2>

          <div className="space-y-2">
            <label htmlFor="date" className="block text-sm text-slate-500">Date</label>
            <input
              id="date"
              name="date"
              type="date"
              required
              defaultValue={new Date(mission.date).toISOString().split("T")[0]}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="location" className="block text-sm text-slate-500">Lieu</label>
            <input
              id="location"
              name="location"
              type="text"
              required
              defaultValue={mission.location}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
        </div>

        {/* Affectation */}
        <div className="space-y-4 p-6 rounded-xl border border-slate-200 bg-white/[0.02]">
          <h2 className="text-sm font-medium text-slate-600">Affectation</h2>

          <div className="space-y-2">
            <label htmlFor="teamId" className="block text-sm text-slate-500">Équipe</label>
            <select
              id="teamId"
              name="teamId"
              required
              defaultValue={mission.teamId}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              {teams.map((team) => (
                <option key={team.id} value={team.id}>{team.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="campaignId" className="block text-sm text-slate-500">Campagne</label>
            <select
              id="campaignId"
              name="campaignId"
              required
              defaultValue={mission.campaignId}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.client})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Capacity */}
        <div className="space-y-4 p-6 rounded-xl border border-slate-200 bg-white/[0.02]">
          <h2 className="text-sm font-medium text-slate-600">Capacité</h2>

          <div className="space-y-2">
            <label htmlFor="capacity" className="block text-sm text-slate-500">
              Nombre max de collecteurs
            </label>
            <input
              id="capacity"
              name="capacity"
              type="number"
              required
              min={mission._count.checkins || 1}
              step={1}
              defaultValue={mission.capacity}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
            <p className="text-xs text-slate-400">
              Minimum : {mission._count.checkins || 1}
              {mission._count.checkins > 0
                ? ` (${mission._count.checkins} check-in${mission._count.checkins > 1 ? "s" : ""} enregistré${mission._count.checkins > 1 ? "s" : ""})`
                : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            Enregistrer
          </button>
          <Link
            href={`/dashboard/missions/${mission.id}`}
            className="px-5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Annuler
          </Link>
        </div>
      </form>
    </div>
  )
}
