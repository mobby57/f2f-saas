import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import Link from "next/link"

export default async function NewTeamPage() {
  const session = await getSession()
  if (!session || (session.role !== "ADMIN" && session.role !== "MANAGER")) {
    redirect("/dashboard/teams")
  }

  // Get available users (not already in a team, or all FIELD users)
  const availableUsers = await prisma.user.findMany({
    where: { role: "FIELD" },
    orderBy: { name: "asc" },
  })

  // Get organizations for multi-tenant
  const organizations = await prisma.organization.findMany({
    orderBy: { name: "asc" },
  })

  async function createTeam(formData: FormData) {
    "use server"

    const name = formData.get("name") as string
    const organizationId = formData.get("organizationId") as string
    const capacityRaw = formData.get("capacity") as string
    const memberIds = formData.getAll("members") as string[]

    if (!name || !organizationId) return

    const capacity = parseInt(capacityRaw, 10)
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new Error("Capacity must be a positive integer greater than zero")
    }

    if (memberIds.length > capacity) {
      throw new Error(`Nombre de membres (${memberIds.length}) dépasse la capacité (${capacity})`)
    }

    const team = await prisma.team.create({
      data: {
        name,
        organizationId,
        capacity,
        members: memberIds.length > 0
          ? { connect: memberIds.map((id) => ({ id })) }
          : undefined,
      },
    })

    redirect(`/dashboard/teams/${team.id}`)
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Nouvelle équipe</h1>
        <p className="text-sm text-slate-500 mt-1">
          Créez une équipe et affectez-y des collecteurs
        </p>
      </div>

      <form action={createTeam} className="space-y-6">
        <div className="space-y-4 p-6 rounded-xl border border-slate-200 bg-white/[0.02]">
          <h2 className="text-sm font-medium text-slate-600">Informations</h2>

          <div className="space-y-2">
            <label htmlFor="name" className="block text-sm text-slate-500">
              Nom de l&apos;équipe
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              placeholder="ex: Équipe Paris Nord"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="organizationId" className="block text-sm text-slate-500">
              Organisation
            </label>
            <select
              id="organizationId"
              name="organizationId"
              required
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
            >
              <option value="">Sélectionner...</option>
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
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
              min={1}
              step={1}
              defaultValue={10}
              placeholder="ex: 10"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
            />
          </div>
        </div>

        {/* Members selection */}
        <div className="space-y-4 p-6 rounded-xl border border-slate-200 bg-white/[0.02]">
          <h2 className="text-sm font-medium text-slate-600">
            Membres ({availableUsers.length} collecteurs disponibles)
          </h2>

          {availableUsers.length === 0 ? (
            <p className="text-sm text-slate-400">
              Aucun collecteur disponible. Créez d&apos;abord des utilisateurs avec le rôle FIELD.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {availableUsers.map((user) => (
                <label
                  key={user.id}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white cursor-pointer"
                >
                  <input
                    type="checkbox"
                    name="members"
                    value={user.id}
                    className="rounded border-slate-300 bg-slate-50 text-blue-600 focus:ring-blue-500/50"
                  />
                  <div>
                    <p className="text-sm text-slate-800">{user.name}</p>
                    <p className="text-xs text-slate-400">{user.email}</p>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            Créer l&apos;équipe
          </button>
          <Link
            href="/dashboard/teams"
            className="px-5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Annuler
          </Link>
        </div>
      </form>
    </div>
  )
}
