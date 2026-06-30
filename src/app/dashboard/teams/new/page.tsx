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
    const memberIds = formData.getAll("members") as string[]

    if (!name || !organizationId) return

    const team = await prisma.team.create({
      data: {
        name,
        organizationId,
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
        <p className="text-sm text-gray-400 mt-1">
          Créez une équipe et affectez-y des collecteurs
        </p>
      </div>

      <form action={createTeam} className="space-y-6">
        <div className="space-y-4 p-6 rounded-xl border border-white/10 bg-white/[0.02]">
          <h2 className="text-sm font-medium text-gray-300">Informations</h2>

          <div className="space-y-2">
            <label htmlFor="name" className="block text-sm text-gray-400">
              Nom de l&apos;équipe
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              placeholder="ex: Équipe Paris Nord"
              className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="organizationId" className="block text-sm text-gray-400">
              Organisation
            </label>
            <select
              id="organizationId"
              name="organizationId"
              required
              className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
            >
              <option value="">Sélectionner...</option>
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Members selection */}
        <div className="space-y-4 p-6 rounded-xl border border-white/10 bg-white/[0.02]">
          <h2 className="text-sm font-medium text-gray-300">
            Membres ({availableUsers.length} collecteurs disponibles)
          </h2>

          {availableUsers.length === 0 ? (
            <p className="text-sm text-gray-500">
              Aucun collecteur disponible. Créez d&apos;abord des utilisateurs avec le rôle FIELD.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {availableUsers.map((user) => (
                <label
                  key={user.id}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/[0.03] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    name="members"
                    value={user.id}
                    className="rounded border-white/20 bg-white/[0.05] text-blue-600 focus:ring-blue-500/50"
                  />
                  <div>
                    <p className="text-sm text-white">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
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
            className="px-5 py-2.5 rounded-lg border border-white/10 text-sm text-gray-300 hover:bg-white/[0.05] transition-colors"
          >
            Annuler
          </Link>
        </div>
      </form>
    </div>
  )
}
