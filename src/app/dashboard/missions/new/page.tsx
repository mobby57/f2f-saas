import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { MissionForm } from "./mission-form"

export default async function NewMissionPage() {
  const session = await getSession()
  if (!session || (session.role !== "ADMIN" && session.role !== "MANAGER")) {
    redirect("/dashboard/missions")
  }

  const [teams, campaigns] = await Promise.all([
    prisma.team.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.campaign.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
      select: { id: true, name: true, client: true },
    }),
  ])

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Nouvelle mission</h1>
        <p className="text-sm text-slate-500 mt-1">
          Planifiez une sortie terrain pour une équipe
        </p>
      </div>

      <MissionForm teams={teams} campaigns={campaigns} />
    </div>
  )
}
