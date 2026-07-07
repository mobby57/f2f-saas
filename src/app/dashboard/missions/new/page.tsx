import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import Link from "next/link"

export default async function NewMissionPage() {
  const session = await getSession()
  if (!session || (session.role !== "ADMIN" && session.role !== "MANAGER")) {
    redirect("/dashboard/missions")
  }

  const [teams, campaigns] = await Promise.all([
    prisma.team.findMany({ orderBy: { name: "asc" } }),
    prisma.campaign.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
    }),
  ])

  async function createMission(formData: FormData) {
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

    await prisma.mission.create({
      data: {
        date: new Date(date),
        location,
        teamId,
        campaignId,
        capacity,
        status: "PLANNED",
      },
    })

    redirect("/dashboard/missions")
  }

  // Generate next 7 days for quick date selection
  const nextDays = Array.from({ length: 14 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return d
  })

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Nouvelle mission</h1>
        <p className="text-sm text-slate-500 mt-1">
          Planifiez une sortie terrain pour une équipe
        </p>
      </div>

      <form action={createMission} className="space-y-6">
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
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
            {/* Quick date chips */}
            <div className="flex flex-wrap gap-2 mt-2">
              {nextDays.slice(0, 7).map((d) => (
                <button
                  key={d.toISOString()}
                  type="button"
                  className="px-2 py-1 text-xs rounded-md bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-900 hover:border-blue-500/30 transition-colors"
                  onClick={undefined}
                  data-date={d.toISOString().split("T")[0]}
                >
                  {d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric" })}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="location" className="block text-sm text-slate-500">Lieu</label>
            <input
              id="location"
              name="location"
              type="text"
              required
              placeholder="ex: Centre commercial Les Halles, Paris"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
        </div>

        {/* Team & Campaign */}
        <div className="space-y-4 p-6 rounded-xl border border-slate-200 bg-white/[0.02]">
          <h2 className="text-sm font-medium text-slate-600">Affectation</h2>

          <div className="space-y-2">
            <label htmlFor="teamId" className="block text-sm text-slate-500">Équipe</label>
            <select
              id="teamId"
              name="teamId"
              required
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <option value="">Sélectionner une équipe...</option>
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
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <option value="">Sélectionner une campagne...</option>
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.client})</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="capacity" className="block text-sm text-slate-500">
              Capacité (nombre max de collecteurs)
            </label>
            <input
              id="capacity"
              name="capacity"
              type="number"
              required
              min={1}
              step={1}
              defaultValue={8}
              placeholder="ex: 8"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            Planifier la mission
          </button>
          <Link
            href="/dashboard/missions"
            className="px-5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Annuler
          </Link>
        </div>
      </form>
    </div>
  )
}
