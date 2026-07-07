import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"

export default async function EditTeamPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getSession()
  if (!session || (session.role !== "ADMIN" && session.role !== "MANAGER")) {
    redirect("/dashboard/teams")
  }

  const { id } = await params

  const team = await prisma.team.findUnique({
    where: { id },
    include: { _count: { select: { members: true } } },
  })

  if (!team) notFound()

  async function updateTeam(formData: FormData) {
    "use server"

    const name = formData.get("name") as string
    const capacityRaw = formData.get("capacity") as string

    if (!name) return

    const capacity = parseInt(capacityRaw, 10)
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new Error("Capacity must be a positive integer greater than zero")
    }

    // Cannot set capacity below current member count
    const currentTeam = await prisma.team.findUnique({
      where: { id },
      include: { _count: { select: { members: true } } },
    })

    if (currentTeam && capacity < currentTeam._count.members) {
      throw new Error(
        `La capacité (${capacity}) ne peut pas être inférieure au nombre de membres actuels (${currentTeam._count.members})`
      )
    }

    await prisma.team.update({
      where: { id },
      data: { name, capacity },
    })

    redirect(`/dashboard/teams/${id}`)
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/dashboard/teams" className="hover:text-slate-900 transition-colors">
          Équipes
        </Link>
        <span>/</span>
        <Link href={`/dashboard/teams/${team.id}`} className="hover:text-slate-900 transition-colors">
          {team.name}
        </Link>
        <span>/</span>
        <span className="text-slate-800">Modifier</span>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Modifier l&apos;équipe</h1>
        <p className="text-sm text-slate-500 mt-1">
          Modifiez le nom et la capacité de l&apos;équipe
        </p>
      </div>

      <form action={updateTeam} className="space-y-6">
        <div className="space-y-4 p-6 rounded-xl border border-slate-200 bg-white/[0.02]">
          <div className="space-y-2">
            <label htmlFor="name" className="block text-sm text-slate-500">
              Nom de l&apos;équipe
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              defaultValue={team.name}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="capacity" className="block text-sm text-slate-500">
              Capacité (nombre max de membres)
            </label>
            <input
              id="capacity"
              name="capacity"
              type="number"
              required
              min={team._count.members || 1}
              step={1}
              defaultValue={team.capacity}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
            />
            <p className="text-xs text-slate-400">
              Minimum : {team._count.members || 1} (nombre de membres actuels)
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
            href={`/dashboard/teams/${team.id}`}
            className="px-5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Annuler
          </Link>
        </div>
      </form>
    </div>
  )
}
