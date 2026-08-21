import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { TeamForm } from "./team-form"

export default async function NewTeamPage() {
  const session = await getSession()
  if (!session || (session.role !== "ADMIN" && session.role !== "MANAGER")) {
    redirect("/dashboard/teams")
  }

  // Get available users (FIELD role)
  const availableUsers = await prisma.user.findMany({
    where: { role: "FIELD" },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  })

  // Get organizations for multi-tenant
  const organizations = await prisma.organization.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  })

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Nouvelle équipe</h1>
        <p className="text-sm text-slate-500 mt-1">
          Créez une équipe et affectez-y des collecteurs
        </p>
      </div>

      <TeamForm availableUsers={availableUsers} organizations={organizations} />
    </div>
  )
}
