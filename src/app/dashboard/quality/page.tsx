import { prisma } from "@/lib/prisma"
import { getTenantContext, tenantWhereByCampaign } from "@/lib/tenant"
import { redirect } from "next/navigation"
import { computeQuality, aggregateQuality } from "@/lib/qualityEngine"

export default async function QualityPage() {
  const ctx = await getTenantContext()
  if (!ctx) redirect("/login")

  const adhesions = await prisma.adhesion.findMany({
    where: { ...tenantWhereByCampaign(ctx), status: "VALIDATED" },
    select: {
      id: true,
      donorFirstName: true,
      donorLastName: true,
      oneMonthOk: true,
      threeMonthOk: true,
      sixMonthOk: true,
      twelveMonthOk: true,
      monthlyAmount: true,
      recruiter: { select: { name: true } },
      campaign: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  })

  const donationsForEngine = adhesions.map((a) => ({
    oneMonthAt: a.oneMonthOk ? new Date() : null,
    threeMonthAt: a.threeMonthOk ? new Date() : null,
    sixMonthAt: a.sixMonthOk ? new Date() : null,
    twelveMonthAt: a.twelveMonthOk ? new Date() : null,
  }))

  const agg = aggregateQuality(donationsForEngine)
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
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Quality Engine</h1>
        <p className="text-slate-500 mt-1">Scoring attrition et suivi qualité</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Score moyen" value={agg.avgSurvivalRate.toFixed(2)} />
        <Stat label="Coût ajusté" value={`${agg.avgAdjustedCost.toFixed(0)} €`} />
        <Stat label="Risque bas" value={`${agg.riskDistribution.LOW}`} />
        <Stat label="Risque haut" value={`${agg.riskDistribution.HIGH}`} />
      </div>

      {/* Mobile cards */}
      <div className="block lg:hidden space-y-3">
        {details.map((d) => (
          <div key={d.id} className="p-4 rounded-xl border border-slate-200 bg-white/[0.02]">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium">{d.donorFirstName} {d.donorLastName}</p>
                <p className="text-xs text-slate-500">{d.recruiter.name} • {d.campaign.name}</p>
              </div>
              <RiskBadge risk={d.risk} />
            </div>
            <div className="flex gap-4 mt-3 text-xs text-slate-500">
              <span>Survival: {(d.survivalRate * 100).toFixed(0)}%</span>
              <span>Coût: {d.adjustedCost.toFixed(0)} €</span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden lg:block rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-slate-500">
              <th className="px-4 py-3">Donateur</th>
              <th className="px-4 py-3">Recruteur</th>
              <th className="px-4 py-3">Campagne</th>
              <th className="px-4 py-3">Survival</th>
              <th className="px-4 py-3">Risque</th>
              <th className="px-4 py-3">Coût ajusté</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {details.map((d) => (
              <tr key={d.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3">{d.donorFirstName} {d.donorLastName}</td>
                <td className="px-4 py-3 text-slate-600">{d.recruiter.name}</td>
                <td className="px-4 py-3 text-slate-500">{d.campaign.name}</td>
                <td className="px-4 py-3">{(d.survivalRate * 100).toFixed(0)}%</td>
                <td className="px-4 py-3"><RiskBadge risk={d.risk} /></td>
                <td className="px-4 py-3">{d.adjustedCost.toFixed(0)} €</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-4 lg:p-5 rounded-xl border border-slate-200 bg-white">
      <p className="text-xs lg:text-sm text-slate-500">{label}</p>
      <p className="text-lg lg:text-2xl font-bold mt-1">{value}</p>
    </div>
  )
}

function RiskBadge({ risk }: { risk: string }) {
  const colors: Record<string, string> = {
    LOW: "bg-green-500/20 text-green-400",
    MEDIUM: "bg-yellow-500/20 text-yellow-400",
    HIGH: "bg-red-500/20 text-red-400",
  }
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[risk]}`}>
      {risk}
    </span>
  )
}
