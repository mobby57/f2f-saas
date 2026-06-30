import { prisma } from "@/lib/prisma"
import { computeQuality, aggregateQuality } from "@/lib/qualityEngine"

export default async function QualityPage() {
  // Fetch validated adhesions for quality scoring
  const adhesions = await prisma.adhesion.findMany({
    where: { status: "VALIDATED" },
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

  // Map to quality engine format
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
      <h1 className="text-2xl font-bold tracking-tight">Quality Engine</h1>
      <p className="text-gray-400">
        Scoring attrition et suivi qualité des adhésions
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Score moyen" value={agg.avgSurvivalRate.toFixed(2)} />
        <Stat
          label="Coût ajusté moyen"
          value={`${agg.avgAdjustedCost.toFixed(0)} €`}
        />
        <Stat label="Risque bas" value={`${agg.riskDistribution.LOW}`} />
        <Stat label="Risque haut" value={`${agg.riskDistribution.HIGH}`} />
      </div>

      <div className="rounded-xl border border-white/10 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/5">
            <tr className="text-left text-gray-400">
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
                <td className="px-4 py-3">
                  {d.donorFirstName} {d.donorLastName}
                </td>
                <td className="px-4 py-3 text-gray-300">{d.recruiter.name}</td>
                <td className="px-4 py-3 text-gray-400">{d.campaign.name}</td>
                <td className="px-4 py-3">
                  {(d.survivalRate * 100).toFixed(0)}%
                </td>
                <td className="px-4 py-3">
                  <RiskBadge risk={d.risk} />
                </td>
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
    <div className="p-5 rounded-xl border border-white/10 bg-white/[0.03]">
      <p className="text-sm text-gray-400">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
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
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[risk]}`}
    >
      {risk}
    </span>
  )
}
