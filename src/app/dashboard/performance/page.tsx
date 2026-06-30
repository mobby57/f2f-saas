import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { computeQuality } from "@/lib/qualityEngine"

export default async function PerformancePage() {
  const session = await getSession()
  if (!session) redirect("/login")
  if (session.role !== "ADMIN" && session.role !== "MANAGER") redirect("/dashboard")

  const recruiters = await prisma.user.findMany({
    where: { role: "FIELD" },
    include: {
      adhesions: {
        select: {
          status: true,
          monthlyAmount: true,
          oneMonthOk: true,
          threeMonthOk: true,
          sixMonthOk: true,
          twelveMonthOk: true,
          createdAt: true,
        },
      },
      team: { select: { name: true } },
    },
    orderBy: { name: "asc" },
  })

  const performance = recruiters.map((r) => {
    const total = r.adhesions.length
    const validated = r.adhesions.filter((a) => a.status === "VALIDATED").length
    const cancelled = r.adhesions.filter((a) => a.status === "CANCELLED").length
    const conversionRate = total > 0 ? validated / total : 0
    const revenue = validated * 260

    const scores = r.adhesions.map((a) =>
      computeQuality({
        oneMonthAt: a.oneMonthOk ? new Date() : null,
        threeMonthAt: a.threeMonthOk ? new Date() : null,
        sixMonthAt: a.sixMonthOk ? new Date() : null,
        twelveMonthAt: a.twelveMonthOk ? new Date() : null,
      })
    )
    const avgQuality = scores.length > 0
      ? scores.reduce((s, q) => s + q.survivalRate, 0) / scores.length
      : 0

    const thisMonth = new Date()
    thisMonth.setDate(1)
    thisMonth.setHours(0, 0, 0, 0)
    const monthAdhesions = r.adhesions.filter(
      (a) => new Date(a.createdAt) >= thisMonth
    ).length

    return { id: r.id, name: r.name, team: r.team?.name || "—", total, validated, cancelled, conversionRate, revenue, avgQuality, monthAdhesions }
  }).sort((a, b) => b.revenue - a.revenue)

  const totalRevenue = performance.reduce((s, p) => s + p.revenue, 0)
  const totalAdhesions = performance.reduce((s, p) => s + p.total, 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Performance</h1>
        <p className="text-sm text-gray-400 mt-1">Classement et métriques collecteurs</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Kpi label="Collecteurs" value={String(performance.length)} />
        <Kpi label="Adhésions" value={String(totalAdhesions)} />
        <Kpi label="CA total" value={`${totalRevenue.toLocaleString("fr-FR")} €`} />
        <Kpi label="Marge" value={`${(performance.reduce((s, p) => s + p.validated, 0) * 30).toLocaleString("fr-FR")} €`} />
      </div>

      <div className="border border-white/10 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10 bg-white/[0.02]">
          <h2 className="text-sm font-medium">🏆 Classement</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-white/[0.02] border-b border-white/5">
            <tr>
              <th className="text-left px-4 py-2 font-medium text-gray-400">#</th>
              <th className="text-left px-4 py-2 font-medium text-gray-400">Collecteur</th>
              <th className="text-left px-4 py-2 font-medium text-gray-400">Équipe</th>
              <th className="text-right px-4 py-2 font-medium text-gray-400">Ce mois</th>
              <th className="text-right px-4 py-2 font-medium text-gray-400">Total</th>
              <th className="text-right px-4 py-2 font-medium text-gray-400">Conversion</th>
              <th className="text-right px-4 py-2 font-medium text-gray-400">Qualité</th>
              <th className="text-right px-4 py-2 font-medium text-gray-400">Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {performance.map((r, i) => (
              <tr key={r.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3">
                  <span className={`font-bold ${i === 0 ? "text-yellow-400" : i === 1 ? "text-gray-300" : i === 2 ? "text-orange-400" : "text-gray-500"}`}>{i + 1}</span>
                </td>
                <td className="px-4 py-3 font-medium">{r.name}</td>
                <td className="px-4 py-3 text-gray-400">{r.team}</td>
                <td className="px-4 py-3 text-right">{r.monthAdhesions}</td>
                <td className="px-4 py-3 text-right">{r.validated}/{r.total}</td>
                <td className="px-4 py-3 text-right">
                  <span className={r.conversionRate > 0.8 ? "text-green-400" : r.conversionRate > 0.5 ? "text-yellow-400" : "text-red-400"}>
                    {(r.conversionRate * 100).toFixed(0)}%
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className={r.avgQuality > 0.7 ? "text-green-400" : r.avgQuality > 0.4 ? "text-yellow-400" : "text-red-400"}>
                    {(r.avgQuality * 100).toFixed(0)}%
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-medium">{r.revenue.toLocaleString("fr-FR")} €</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-4 rounded-xl border border-white/10 bg-white/[0.03]">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-xl font-bold mt-1">{value}</p>
    </div>
  )
}
