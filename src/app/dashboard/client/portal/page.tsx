import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { computeQuality } from "@/lib/qualityEngine"

export default async function ClientPortalPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  // Client portal: show campaigns where this org is the client
  // For non-CLIENT roles, show all (admin preview)
  const campaigns = await prisma.campaign.findMany({
    where: session.role === "CLIENT" ? { client: session.name } : {},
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
      _count: { select: { missions: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  // Aggregate stats across all campaigns
  const allAdhesions = campaigns.flatMap((c) => c.adhesions)
  const totalAdhesions = allAdhesions.length
  const validated = allAdhesions.filter((a) => a.status === "VALIDATED")
  const cancelled = allAdhesions.filter((a) => a.status === "CANCELLED")
  const totalRevenue = validated.length * 260
  const attritionRate = totalAdhesions > 0 ? cancelled.length / totalAdhesions : 0

  // Quality metrics
  const qualityScores = validated.map((a) =>
    computeQuality({
      oneMonthAt: a.oneMonthOk ? new Date() : null,
      threeMonthAt: a.threeMonthOk ? new Date() : null,
      sixMonthAt: a.sixMonthOk ? new Date() : null,
      twelveMonthAt: a.twelveMonthOk ? new Date() : null,
    })
  )
  const avgSurvival = qualityScores.length > 0
    ? qualityScores.reduce((s, q) => s + q.survivalRate, 0) / qualityScores.length
    : 0

  // Monthly breakdown
  const monthlyData = new Map<string, { count: number; revenue: number }>()
  validated.forEach((a) => {
    const month = new Date(a.createdAt).toLocaleDateString("fr-FR", { month: "short", year: "2-digit" })
    const existing = monthlyData.get(month) || { count: 0, revenue: 0 }
    existing.count++
    existing.revenue += 260
    monthlyData.set(month, existing)
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Portail Client</h1>
          <p className="text-sm text-slate-500 mt-1">
            KPIs transparents de vos campagnes de collecte terrain
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400">Connecté en tant que</p>
          <p className="text-sm font-medium">{session.name}</p>
        </div>
      </div>

      {/* Global KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard label="Adhésions totales" value={String(totalAdhesions)} />
        <KpiCard label="Validées" value={String(validated.length)} color="text-green-400" />
        <KpiCard label="Taux de survie" value={`${(avgSurvival * 100).toFixed(0)}%`} color={avgSurvival > 0.7 ? "text-green-400" : "text-yellow-400"} />
        <KpiCard label="Attrition" value={`${(attritionRate * 100).toFixed(0)}%`} color={attritionRate > 0.2 ? "text-red-400" : "text-green-400"} />
        <KpiCard label="Investissement" value={`${totalRevenue.toLocaleString("fr-FR")} €`} />
      </div>

      {/* Transparency banner */}
      <div className="p-4 rounded-xl border border-blue-500/20 bg-blue-500/5">
        <div className="flex items-center gap-3">
          <span className="text-lg">🔍</span>
          <div>
            <p className="text-sm font-medium text-blue-300">Transparence totale</p>
            <p className="text-xs text-slate-500">
              Toutes les données sont mises à jour en temps réel. Suivi qualité à J+30, J+90, J+180, J+365.
            </p>
          </div>
        </div>
      </div>

      {/* Campaigns breakdown */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Vos campagnes</h2>
        {campaigns.length === 0 ? (
          <p className="text-slate-400">Aucune campagne trouvée</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {campaigns.map((campaign) => {
              const campValidated = campaign.adhesions.filter((a) => a.status === "VALIDATED")
              const campCancelled = campaign.adhesions.filter((a) => a.status === "CANCELLED")
              const campAttrition = campaign.adhesions.length > 0
                ? campCancelled.length / campaign.adhesions.length
                : 0

              return (
                <div key={campaign.id} className="p-5 rounded-xl border border-slate-200 bg-white/[0.02]">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">{campaign.name}</h3>
                    <StatusBadge status={campaign.status} />
                  </div>

                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div>
                      <p className="text-xs text-slate-500">Adhésions</p>
                      <p className="text-lg font-bold">{campaign.adhesions.length}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Validées</p>
                      <p className="text-lg font-bold text-green-400">{campValidated.length}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Attrition</p>
                      <p className={`text-lg font-bold ${campAttrition > 0.15 ? "text-red-400" : "text-green-400"}`}>
                        {(campAttrition * 100).toFixed(0)}%
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{campaign._count.missions} missions</span>
                    <span>
                      {new Date(campaign.startDate).toLocaleDateString("fr-FR")}
                      {campaign.endDate && ` → ${new Date(campaign.endDate).toLocaleDateString("fr-FR")}`}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Monthly performance */}
      {monthlyData.size > 0 && (
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02]">
            <h2 className="text-sm font-medium">Performance mensuelle</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-white/[0.02] border-b border-white/5">
              <tr>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Mois</th>
                <th className="text-right px-4 py-2 font-medium text-slate-500">Adhésions</th>
                <th className="text-right px-4 py-2 font-medium text-slate-500">Investissement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {Array.from(monthlyData.entries()).map(([month, data]) => (
                <tr key={month}>
                  <td className="px-4 py-3">{month}</td>
                  <td className="px-4 py-3 text-right">{data.count}</td>
                  <td className="px-4 py-3 text-right">{data.revenue.toLocaleString("fr-FR")} €</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Quality details */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02]">
          <h2 className="text-sm font-medium">Suivi qualité — Checkpoints</h2>
        </div>
        <div className="p-4">
          <div className="grid grid-cols-4 gap-4 text-center">
            <CheckpointCard
              label="J+30"
              value={validated.filter((a) => a.oneMonthOk === true).length}
              total={validated.length}
            />
            <CheckpointCard
              label="J+90"
              value={validated.filter((a) => a.threeMonthOk === true).length}
              total={validated.length}
            />
            <CheckpointCard
              label="J+180"
              value={validated.filter((a) => a.sixMonthOk === true).length}
              total={validated.length}
            />
            <CheckpointCard
              label="J+365"
              value={validated.filter((a) => a.twelveMonthOk === true).length}
              total={validated.length}
            />
          </div>
        </div>
      </div>

      {/* Export */}
      <div className="flex gap-3">
        <button className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
          📊 Exporter rapport (CSV)
        </button>
        <button className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
          📄 Rapport RSE (PDF)
        </button>
      </div>
    </div>
  )
}

function KpiCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-xl font-bold mt-1 ${color || ""}`}>{value}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ACTIVE: "bg-green-500/10 text-green-400 border-green-500/20",
    DRAFT: "bg-gray-500/10 text-slate-500 border-gray-500/20",
    PAUSED: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    COMPLETED: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs border ${styles[status] || styles.DRAFT}`}>
      {status}
    </span>
  )
}

function CheckpointCard({ label, value, total }: { label: string; value: number; total: number }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0
  const color = pct >= 80 ? "text-green-400" : pct >= 50 ? "text-yellow-400" : "text-red-400"
  return (
    <div className="p-3 rounded-lg border border-white/5 bg-white/[0.02]">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${color}`}>{pct}%</p>
      <p className="text-[10px] text-slate-400 mt-1">{value}/{total}</p>
    </div>
  )
}
