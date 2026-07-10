import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"
import { generateProjectTransparency, generateMarketInsights } from "@/lib/transparency.service"

/**
 * Page Benchmark réseau — visible par ADMIN et MANAGER (Gold+)
 * 
 * Données anonymisées du réseau pour se positionner.
 * C'est la valeur d'agrégateur : personne d'autre n'a ces données.
 */
export default async function BenchmarkPage() {
  const ctx = await getTenantContext()
  if (!ctx) redirect("/login")
  if (!["ADMIN", "MANAGER"].includes(ctx.user.role)) redirect("/dashboard")

  const insights = await generateMarketInsights()

  // Stats réseau globales
  const [totalOrgs, totalAdhesions, totalContracts] = await Promise.all([
    prisma.organization.count({ where: { contractAssignments: { some: {} } } }),
    prisma.adhesion.count({ where: { status: "VALIDATED" } }),
    prisma.contract.count({ where: { status: { in: ["SIGNED", "IN_PROGRESS", "COMPLETED"] } } }),
  ])

  // Distribution des certifications
  const certs = await prisma.certification.findMany({
    where: { validUntil: { gte: new Date() } },
    orderBy: { evaluatedAt: "desc" },
  })
  const certByOrg = new Map<string, string>()
  for (const c of certs) {
    if (!certByOrg.has(c.organizationId)) certByOrg.set(c.organizationId, c.level)
  }
  const certDistribution = {
    platinum: Array.from(certByOrg.values()).filter((l) => l === "PLATINUM").length,
    gold: Array.from(certByOrg.values()).filter((l) => l === "GOLD").length,
    silver: Array.from(certByOrg.values()).filter((l) => l === "SILVER").length,
    bronze: Array.from(certByOrg.values()).filter((l) => l === "BRONZE").length,
  }

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Benchmark réseau</h1>
        <p className="text-slate-500 text-sm mt-1">
          Données agrégées et anonymisées — positionnez-vous vs le marché
        </p>
      </div>

      {/* Stats réseau */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Partenaires actifs" value={totalOrgs} />
        <StatCard label="Adhésions validées" value={totalAdhesions} />
        <StatCard label="Contrats traités" value={totalContracts} />
        <StatCard label="Volume mensuel est." value={`${Math.round(totalAdhesions / Math.max(1, totalContracts))}/contrat`} />
      </div>

      {/* Distribution certification */}
      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-4">Distribution des certifications</h2>
        <div className="flex items-end gap-3 h-32">
          <CertBar label="💎 Platinum" count={certDistribution.platinum} total={totalOrgs} color="bg-indigo-500" />
          <CertBar label="🥇 Gold" count={certDistribution.gold} total={totalOrgs} color="bg-yellow-500" />
          <CertBar label="🥈 Silver" count={certDistribution.silver} total={totalOrgs} color="bg-slate-400" />
          <CertBar label="🥉 Bronze" count={certDistribution.bronze} total={totalOrgs} color="bg-orange-500" />
        </div>
      </section>

      {/* Market Insights */}
      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-4">Insights marché</h2>
        {insights.length === 0 ? (
          <p className="text-sm text-slate-400">Pas assez de données pour générer des insights (minimum 20 adhésions)</p>
        ) : (
          <div className="space-y-4">
            {insights.map((insight, i) => (
              <div key={i} className="border border-slate-100 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-medium text-slate-800 text-sm">{insight.metric}</p>
                  <div className="text-right">
                    <p className="text-lg font-bold text-slate-800">
                      {typeof insight.value === "number" && insight.value > 100 ? `${insight.value}€` : `${insight.value}%`}
                    </p>
                    <p className="text-xs text-slate-400">Réseau</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500 mb-2">
                  <span>Marché estimé : {typeof insight.marketEstimate === "number" && insight.marketEstimate > 100 ? `${insight.marketEstimate}€` : `${insight.marketEstimate}%`}</span>
                  <span>•</span>
                  <span>{insight.source}</span>
                </div>
                <p className="text-sm text-slate-600 bg-slate-50 rounded px-3 py-2">{insight.interpretation}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Disclaimer */}
      <p className="text-xs text-slate-400 text-center">
        Données anonymisées et agrégées. Aucune information nominative n'est partagée entre partenaires.
        Les estimations marché sont basées sur les rapports publics (France Générosités, iRaiser, CAF).
      </p>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
      <p className="text-2xl font-bold text-slate-800">{value}</p>
      <p className="text-xs text-slate-500 mt-1">{label}</p>
    </div>
  )
}

function CertBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const pct = total > 0 ? (count / total) * 100 : 0
  return (
    <div className="flex-1 flex flex-col items-center gap-1">
      <div className="w-full bg-slate-100 rounded-t-lg relative" style={{ height: "100px" }}>
        <div className={`absolute bottom-0 w-full rounded-t-lg ${color}`} style={{ height: `${Math.max(pct, 5)}%` }} />
      </div>
      <p className="text-xs text-slate-600 font-medium">{count}</p>
      <p className="text-[10px] text-slate-400">{label}</p>
    </div>
  )
}
