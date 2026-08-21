import { prisma } from "@/lib/prisma"
import { getTenantContext, tenantWhereByCampaign } from "@/lib/tenant"
import { redirect } from "next/navigation"
import Link from "next/link"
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
      donorEmail: true,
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

  const highRisk = details.filter((d) => d.risk === "HIGH")
  const canAct = ctx.user.role === "ADMIN" || ctx.user.role === "MANAGER"

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Quality Engine</h1>
          <p className="text-slate-500 mt-1">
            {highRisk.length > 0 ? (
              <span className="text-red-600 font-medium">{highRisk.length} donateur{highRisk.length > 1 ? "s" : ""} à risque élevé</span>
            ) : (
              "Scoring attrition et suivi qualité"
            )}
          </p>
        </div>
        <Link href="/dashboard/adhesions?status=VALIDATED" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
          Voir toutes les adhésions →
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Score moyen" value={agg.avgSurvivalRate.toFixed(2)} />
        <Stat label="Coût ajusté" value={`${agg.avgAdjustedCost.toFixed(0)} €`} />
        <Stat label="Risque bas" value={`${agg.riskDistribution.LOW}`} color="text-green-600" />
        <Stat label="Risque élevé" value={`${agg.riskDistribution.HIGH}`} color={agg.riskDistribution.HIGH > 0 ? "text-red-600" : "text-slate-700"} />
      </div>

      {/* Alerte risque élevé */}
      {canAct && highRisk.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm font-semibold text-red-800 mb-3">
            {highRisk.length} donateur{highRisk.length > 1 ? "s" : ""} à risque d'attrition — action recommandée
          </p>
          <div className="space-y-2">
            {highRisk.slice(0, 5).map((d) => (
              <div key={d.id} className="flex items-center justify-between bg-white rounded-lg px-4 py-2.5 border border-red-100">
                <div>
                  <p className="text-sm font-medium text-slate-800">{d.donorFirstName} {d.donorLastName}</p>
                  <p className="text-xs text-slate-500">{d.recruiter.name} · Survie {(d.survivalRate * 100).toFixed(0)}% · {d.monthlyAmount}€/mois</p>
                </div>
                <div className="flex gap-2">
                  <Link href={`/dashboard/adhesions/${d.id}`} className="px-3 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50">
                    Voir
                  </Link>
                  {d.donorEmail && (
                    <a href={`mailto:${d.donorEmail}?subject=Votre don mensuel`} className="px-3 py-1 rounded-md bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition-colors">
                      Contacter
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mobile */}
      <div className="block lg:hidden space-y-3">
        {details.map((d) => (
          <Link key={d.id} href={`/dashboard/adhesions/${d.id}`} className="block p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-300 transition-colors">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium text-slate-800">{d.donorFirstName} {d.donorLastName}</p>
                <p className="text-xs text-slate-500">{d.recruiter.name} • {d.campaign.name}</p>
              </div>
              <RiskBadge risk={d.risk} />
            </div>
            <div className="flex gap-4 mt-3 text-xs text-slate-500">
              <span>Survie: {(d.survivalRate * 100).toFixed(0)}%</span>
              <span>Coût: {d.adjustedCost.toFixed(0)} €</span>
            </div>
          </Link>
        ))}
      </div>

      {/* Desktop */}
      <div className="hidden lg:block rounded-xl border border-slate-200 overflow-hidden bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-left text-slate-500">
              <th className="px-4 py-3 font-medium">Donateur</th>
              <th className="px-4 py-3 font-medium">Recruteur</th>
              <th className="px-4 py-3 font-medium">Campagne</th>
              <th className="px-4 py-3 font-medium">Survie</th>
              <th className="px-4 py-3 font-medium">Risque</th>
              <th className="px-4 py-3 font-medium">Coût ajusté</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {details.map((d) => (
              <tr key={d.id} className={`hover:bg-slate-50 transition-colors ${d.risk === "HIGH" ? "bg-red-50/40" : ""}`}>
                <td className="px-4 py-3">
                  <Link href={`/dashboard/adhesions/${d.id}`} className="font-medium text-slate-800 hover:text-blue-600">
                    {d.donorFirstName} {d.donorLastName}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-600">{d.recruiter.name}</td>
                <td className="px-4 py-3 text-slate-500">{d.campaign.name}</td>
                <td className="px-4 py-3 font-medium">{(d.survivalRate * 100).toFixed(0)}%</td>
                <td className="px-4 py-3"><RiskBadge risk={d.risk} /></td>
                <td className="px-4 py-3">{d.adjustedCost.toFixed(0)} €</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex gap-1.5 justify-end">
                    <Link href={`/dashboard/adhesions/${d.id}`} className="px-2.5 py-1 rounded-md border border-slate-200 text-xs text-slate-600 hover:bg-slate-50">
                      Détail
                    </Link>
                    {d.risk === "HIGH" && d.donorEmail && (
                      <a href={`mailto:${d.donorEmail}?subject=Votre don mensuel`} className="px-2.5 py-1 rounded-md bg-red-600 text-white text-xs hover:bg-red-700 transition-colors">
                        Contacter
                      </a>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="p-4 lg:p-5 rounded-xl border border-slate-200 bg-white">
      <p className="text-xs lg:text-sm text-slate-500">{label}</p>
      <p className={`text-lg lg:text-2xl font-bold mt-1 ${color || "text-slate-800"}`}>{value}</p>
    </div>
  )
}

function RiskBadge({ risk }: { risk: string }) {
  const colors: Record<string, string> = {
    LOW: "bg-green-50 text-green-700 border-green-200",
    MEDIUM: "bg-amber-50 text-amber-700 border-amber-200",
    HIGH: "bg-red-50 text-red-700 border-red-200",
  }
  const labels: Record<string, string> = { LOW: "Bas", MEDIUM: "Moyen", HIGH: "Élevé" }
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${colors[risk] || ""}`}>
      {labels[risk] || risk}
    </span>
  )
}
