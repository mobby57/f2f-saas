import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function TeamPage() {
  const session = await getSession()
  if (!session || !["MANAGER", "ADMIN"].includes(session.role)) redirect("/dashboard")

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  // Récupérer les équipes du manager
  const teams = await prisma.team.findMany({
    where: { managerId: session.id },
    include: {
      members: {
        select: { id: true, name: true, email: true },
      },
    },
  })

  // Si admin, récupérer toutes les équipes
  const allTeams = session.role === "ADMIN"
    ? await prisma.team.findMany({
        include: { members: { select: { id: true, name: true, email: true } } },
      })
    : teams

  // Stats par recruteur aujourd'hui
  const recruiterIds = allTeams.flatMap((t) => t.members.map((m) => m.id))

  const todayAdhesions = await prisma.adhesion.findMany({
    where: {
      recruiterId: { in: recruiterIds },
      createdAt: { gte: today, lt: tomorrow },
    },
    select: { recruiterId: true, status: true },
  })

  // Agrégation par recruteur
  const recruiterStats = new Map<string, { validated: number; total: number }>()
  for (const a of todayAdhesions) {
    const current = recruiterStats.get(a.recruiterId) ?? { validated: 0, total: 0 }
    current.total++
    if (a.status === "VALIDATED") current.validated++
    recruiterStats.set(a.recruiterId, current)
  }

  // Alertes
  const alerts: { type: "warning" | "danger"; message: string }[] = []

  for (const team of allTeams) {
    for (const member of team.members) {
      const stats = recruiterStats.get(member.id)
      if (stats && stats.total > 3 && stats.validated / stats.total < 0.3) {
        alerts.push({
          type: "danger",
          message: `${member.name} — conversion très faible (${Math.round((stats.validated / stats.total) * 100)}%)`,
        })
      }
    }
  }

  // Total équipe
  const totalValidated = todayAdhesions.filter((a) => a.status === "VALIDATED").length
  const totalAdhesions = todayAdhesions.length
  const teamConversion = totalAdhesions > 0 ? Math.round((totalValidated / totalAdhesions) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold">Performance équipe</h1>
        <p className="text-sm text-gray-400 mt-0.5">Temps réel — aujourd&apos;hui</p>
      </div>

      {/* KPI globaux */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl border border-white/10 bg-white/[0.03]">
          <p className="text-sm text-gray-400">Adhésions validées</p>
          <p className="text-3xl font-bold mt-1 text-green-400">{totalValidated}</p>
          <p className="text-xs text-gray-500 mt-1">sur {totalAdhesions} total</p>
        </div>
        <div className="p-5 rounded-xl border border-white/10 bg-white/[0.03]">
          <p className="text-sm text-gray-400">Conversion équipe</p>
          <p className={`text-3xl font-bold mt-1 ${teamConversion >= 50 ? "text-green-400" : teamConversion >= 30 ? "text-yellow-400" : "text-red-400"}`}>
            {teamConversion}%
          </p>
        </div>
        <div className="p-5 rounded-xl border border-white/10 bg-white/[0.03]">
          <p className="text-sm text-gray-400">Revenu généré</p>
          <p className="text-3xl font-bold mt-1">{(totalValidated * 260).toLocaleString("fr-FR")} €</p>
        </div>
      </div>

      {/* Alertes */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-medium text-red-400">⚠️ Alertes ({alerts.length})</h2>
          {alerts.map((alert, i) => (
            <div
              key={i}
              className={`p-3 rounded-lg border text-sm ${
                alert.type === "danger"
                  ? "border-red-500/20 bg-red-500/5 text-red-300"
                  : "border-yellow-500/20 bg-yellow-500/5 text-yellow-300"
              }`}
              role="alert"
            >
              {alert.message}
            </div>
          ))}
        </div>
      )}

      {/* Tableau recruteurs */}
      {allTeams.map((team) => (
        <div key={team.id} className="border border-white/10 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-white/10 bg-white/[0.02]">
            <h2 className="text-sm font-medium">{team.name}</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="px-4 py-2 text-left text-gray-500 font-medium">Recruteur</th>
                  <th className="px-4 py-2 text-center text-gray-500 font-medium">Validées</th>
                  <th className="px-4 py-2 text-center text-gray-500 font-medium">Total</th>
                  <th className="px-4 py-2 text-center text-gray-500 font-medium">Conversion</th>
                  <th className="px-4 py-2 text-right text-gray-500 font-medium">Revenu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {team.members.map((member) => {
                  const stats = recruiterStats.get(member.id) ?? { validated: 0, total: 0 }
                  const conversion = stats.total > 0 ? Math.round((stats.validated / stats.total) * 100) : 0
                  return (
                    <tr key={member.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <p className="font-medium">{member.name}</p>
                      </td>
                      <td className="px-4 py-3 text-center text-green-400 font-medium">{stats.validated}</td>
                      <td className="px-4 py-3 text-center text-gray-400">{stats.total}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`${conversion >= 50 ? "text-green-400" : conversion >= 30 ? "text-yellow-400" : "text-red-400"}`}>
                          {conversion}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-medium">{(stats.validated * 260).toLocaleString("fr-FR")} €</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {allTeams.length === 0 && (
        <div className="p-8 text-center border border-white/10 rounded-xl">
          <p className="text-gray-500">Aucune équipe configurée</p>
        </div>
      )}
    </div>
  )
}
