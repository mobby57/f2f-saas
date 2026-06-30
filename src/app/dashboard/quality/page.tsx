import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { computeQuality, aggregateQuality } from "@/lib/qualityEngine"

export default async function QualityPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  // Fetch all validated adhesions with recruiter info
  const adhesions = await prisma.adhesion.findMany({
    where: { status: { in: ["VALIDATED", "CANCELLED"] } },
    select: {
      id: true,
      status: true,
      donorFirstName: true,
      donorLastName: true,
      oneMonthOk: true,
      threeMonthOk: true,
      sixMonthOk: true,
      twelveMonthOk: true,
      monthlyAmount: true,
      cancelledAt: true,
      recruiterId: true,
      recruiter: { select: { id: true, name: true } },
      campaign: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  // Global quality metrics
  const donationsForEngine = adhesions.map((a) => ({
    oneMonthAt: a.oneMonthOk ? new Date() : null,
    threeMonthAt: a.threeMonthOk ? new Date() : null,
    sixMonthAt: a.sixMonthOk ? new Date() : null,
    twelveMonthAt: a.twelveMonthOk ? new Date() : null,
  }))

  const globalQuality = aggregateQuality(donationsForEngine)

  // Compute per-recruiter scores
  const recruiterMap = new Map<
    string,
    {
      name: string
      total: number
      validated: number
      cancelled: number
      totalSurvival: number
      riskHigh: number
      riskMedium: number
      riskLow: number
      totalRevenue: number
    }
  >()

  adhesions.forEach((a) => {
    const existing = recruiterMap.get(a.recruiterId) || {
      name: a.recruiter.name,
      total: 0,
      validated: 0,
      cancelled: 0,
      totalSurvival: 0,
      riskHigh: 0,
      riskMedium: 0,
      riskLow: 0,
      totalRevenue: 0,
    }

    existing.total++
    if (a.status === "VALIDATED") existing.validated++
    if (a.status === "CANCELLED") existing.cancelled++

    const q = computeQuality({
      oneMonthAt: a.oneMonthOk ? new Date() : null,
      threeMonthAt: a.threeMonthOk ? new Date() : null,
      sixMonthAt: a.sixMonthOk ? new Date() : null,
      twelveMonthAt: a.twelveMonthOk ? new Date() : null,
    })

    existing.totalSurvival += q.survivalRate
    if (q.risk === "HIGH") existing.riskHigh++
    if (q.risk === "MEDIUM") existing.riskMedium++
    if (q.risk === "LOW") existing.riskLow++
    existing.totalRevenue += a.monthlyAmount * 12 * q.survivalRate

    recruiterMap.set(a.recruiterId, existing)
  })

  // Sort recruiters by average survival (best first)
  const recruiterScores = Array.from(recruiterMap.entries())
    .map(([id, data]) => ({
      id,
      ...data,
      avgSurvival: data.total > 0 ? data.totalSurvival / data.total : 0,
      attritionRate: data.total > 0 ? data.cancelled / data.total : 0,
    }))
    .sort((a, b) => b.avgSurvival - a.avgSurvival)

  // Per-adhesion details (top 20)
  const details = adhesions.slice(0, 20).map((a) => {
    const q = computeQuality({
      oneMonthAt: a.oneMonthOk ? new Date() : null,
      threeMonthAt: a.threeMonthOk ? new Date() : null,
      sixMonthAt: a.sixMonthOk ? new Date() : null,
      twelveMonthAt: a.twelveMonthOk ? new Date() : null,
    })
    return { ...a, ...q }
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Quality Engine</h1>
        <p className="text-sm text-gray-400 mt-1">
          Scoring attrition, performance collecteurs et suivi qualité
        </p>
      </div>

      {/* Global KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <KpiCard
          label="Score moyen"
          value={`${(globalQuality.avgSurvivalRate * 100).toFixed(0)}%`}
          color={globalQuality.avgSurvivalRate > 0.7 ? "text-green-400" : "text-yellow-400"}
        />
        <KpiCard
          label="Coût ajusté moyen"
          value={`${globalQuality.avgAdjustedCost.toFixed(0)} €`}
        />
        <KpiCard
          label="Risque bas"
          value={String(globalQuality.riskDistribution.LOW)}
          color="text-green-400"
        />
        <KpiCard
          label="Risque haut"
          value={String(globalQuality.riskDistribution.HIGH)}
          color={globalQuality.riskDistribution.HIGH > 0 ? "text-red-400" : ""}
        />
      </div>

      {/* Recruiter Scoreboard */}
      <div className="border border-white/10 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10 bg-white/[0.02]">
          <h2 className="text-sm font-medium">🏆 Classement Collecteurs</h2>
        </div>
        {recruiterScores.length === 0 ? (
          <p className="p-4 text-sm text-gray-500">Pas encore de données</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-white/[0.02] border-b border-white/5">
              <tr>
                <th className="text-left px-4 py-2 font-medium text-gray-400">#</th>
                <th className="text-left px-4 py-2 font-medium text-gray-400">Collecteur</th>
                <th className="text-right px-4 py-2 font-medium text-gray-400">Adhésions</th>
                <th className="text-right px-4 py-2 font-medium text-gray-400">Score qualité</th>
                <th className="text-right px-4 py-2 font-medium text-gray-400">Attrition</th>
                <th className="text-left px-4 py-2 font-medium text-gray-400">Répartition risque</th>
                <th className="text-right px-4 py-2 font-medium text-gray-400">Revenue estimé</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recruiterScores.map((r, index) => (
                <tr key={r.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    <span className={`text-sm font-bold ${
                      index === 0 ? "text-yellow-400" :
                      index === 1 ? "text-gray-300" :
                      index === 2 ? "text-orange-400" : "text-gray-500"
                    }`}>
                      {index + 1}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium">{r.name}</td>
                  <td className="px-4 py-3 text-right text-gray-300">{r.total}</td>
                  <td className="px-4 py-3 text-right">
                    <ScoreBar value={r.avgSurvival} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={`text-sm ${
                      r.attritionRate > 0.2 ? "text-red-400" :
                      r.attritionRate > 0.1 ? "text-yellow-400" : "text-green-400"
                    }`}>
                      {(r.attritionRate * 100).toFixed(0)}%
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {r.riskLow > 0 && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-green-500/10 text-green-400">
                          {r.riskLow} LOW
                        </span>
                      )}
                      {r.riskMedium > 0 && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-yellow-500/10 text-yellow-400">
                          {r.riskMedium} MED
                        </span>
                      )}
                      {r.riskHigh > 0 && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-red-500/10 text-red-400">
                          {r.riskHigh} HIGH
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-300">
                    {r.totalRevenue.toLocaleString("fr-FR", { maximumFractionDigits: 0 })} €
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Adhesion details */}
      <div className="border border-white/10 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10 bg-white/[0.02]">
          <h2 className="text-sm font-medium">Détail adhésions (dernières 20)</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-white/[0.02] border-b border-white/5">
            <tr>
              <th className="text-left px-4 py-2 font-medium text-gray-400">Donateur</th>
              <th className="text-left px-4 py-2 font-medium text-gray-400">Collecteur</th>
              <th className="text-left px-4 py-2 font-medium text-gray-400">Campagne</th>
              <th className="text-center px-4 py-2 font-medium text-gray-400">J+30</th>
              <th className="text-center px-4 py-2 font-medium text-gray-400">J+90</th>
              <th className="text-center px-4 py-2 font-medium text-gray-400">J+180</th>
              <th className="text-center px-4 py-2 font-medium text-gray-400">J+365</th>
              <th className="text-left px-4 py-2 font-medium text-gray-400">Score</th>
              <th className="text-left px-4 py-2 font-medium text-gray-400">Risque</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {details.map((d) => (
              <tr key={d.id} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-4 py-3">
                  {d.donorFirstName} {d.donorLastName}
                </td>
                <td className="px-4 py-3 text-gray-300">{d.recruiter.name}</td>
                <td className="px-4 py-3 text-gray-400">{d.campaign.name}</td>
                <td className="px-4 py-3 text-center">
                  <CheckpointDot value={d.oneMonthOk} />
                </td>
                <td className="px-4 py-3 text-center">
                  <CheckpointDot value={d.threeMonthOk} />
                </td>
                <td className="px-4 py-3 text-center">
                  <CheckpointDot value={d.sixMonthOk} />
                </td>
                <td className="px-4 py-3 text-center">
                  <CheckpointDot value={d.twelveMonthOk} />
                </td>
                <td className="px-4 py-3">
                  <ScoreBar value={d.survivalRate} />
                </td>
                <td className="px-4 py-3">
                  <RiskBadge risk={d.risk} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function KpiCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="p-4 rounded-xl border border-white/10 bg-white/[0.03]">
      <p className="text-xs text-gray-400">{label}</p>
      <p className={`text-xl font-bold mt-1 ${color || ""}`}>{value}</p>
    </div>
  )
}

function ScoreBar({ value }: { value: number }) {
  const pct = Math.round(value * 100)
  const color = pct >= 75 ? "bg-green-400" : pct >= 50 ? "bg-yellow-400" : "bg-red-400"
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-300">{pct}%</span>
    </div>
  )
}

function RiskBadge({ risk }: { risk: string }) {
  const styles: Record<string, string> = {
    LOW: "bg-green-500/10 text-green-400 border-green-500/20",
    MEDIUM: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    HIGH: "bg-red-500/10 text-red-400 border-red-500/20",
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs border ${styles[risk] || ""}`}>
      {risk}
    </span>
  )
}

function CheckpointDot({ value }: { value: boolean | null }) {
  if (value === true) return <span className="text-green-400">✓</span>
  if (value === false) return <span className="text-red-400">✗</span>
  return <span className="text-gray-600">—</span>
}
