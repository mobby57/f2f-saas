import { simulateMarge, SCENARIOS } from "@/lib/margeSimulation"

export default function SimulationPage() {
  const results = Object.entries(SCENARIOS).map(([name, input]) => ({
    name,
    input,
    result: simulateMarge(input),
  }))

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Simulation Marge</h1>
        <p className="text-slate-500 mt-1">3 scénarios : conservateur, optimiste, stressé</p>
      </div>

      {/* Comparaison rapide */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {results.map(({ name, result }) => (
          <div key={name} className={`p-6 rounded-xl border ${result.riskScore === "LOW" ? "border-green-500/30" : result.riskScore === "MEDIUM" ? "border-yellow-500/30" : "border-red-500/30"} bg-white/[0.02]`}>
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-bold capitalize">{name}</h3>
              <RiskBadge risk={result.riskScore} />
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <Row label="Marge/adhésion" value={`${result.netMarginPerAdhesion.toFixed(0)} €`} />
              <Row label="Taux de marge" value={`${result.marginRate.toFixed(1)}%`} />
              <Row label="Marge mensuelle" value={`${result.monthlyNetMargin.toLocaleString("fr-FR")} €`} />
              <Row label="Marge annuelle" value={`${result.totalNetMargin.toLocaleString("fr-FR")} €`} />
              <Row label="Break-even" value={`${result.breakEvenAdhesions} adhésions/mois`} />
              <Row label="Marge qualité-ajustée" value={`${result.qualityAdjustedMargin.toFixed(0)} €/adhésion`} />
            </div>
          </div>
        ))}
      </div>

      {/* Détail scénario optimiste */}
      <div>
        <h2 className="text-xl font-bold mb-4">Détail — Scénario Optimiste</h2>
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr className="text-left text-slate-500">
                <th className="px-4 py-3">Poste</th>
                <th className="px-4 py-3 text-right">Par adhésion</th>
                <th className="px-4 py-3 text-right">Mensuel</th>
                <th className="px-4 py-3 text-right">Annuel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {(() => {
                const r = results.find((x) => x.name === "optimiste")!.result
                const rows = [
                  { label: "Revenu", perUnit: r.revenuePerAdhesion, monthly: r.monthlyRevenue, annual: r.totalRevenue },
                  { label: "Coûts directs", perUnit: -r.directCostPerAdhesion, monthly: -r.monthlyDirectCosts, annual: -r.monthlyDirectCosts * 12 },
                  { label: "Coûts indirects", perUnit: -r.indirectCostPerAdhesion, monthly: -r.monthlyIndirectCosts, annual: -r.monthlyIndirectCosts * 12 },
                  { label: "Pénalités attrition", perUnit: -r.attritionCostPerAdhesion, monthly: -r.monthlyAttritionPenalty, annual: -r.monthlyAttritionPenalty * 12 },
                  { label: "MARGE NETTE", perUnit: r.netMarginPerAdhesion, monthly: r.monthlyNetMargin, annual: r.totalNetMargin },
                ]
                return rows.map((row) => (
                  <tr key={row.label} className={`hover:bg-white/[0.02] ${row.label === "MARGE NETTE" ? "font-bold" : ""}`}>
                    <td className="px-4 py-3">{row.label}</td>
                    <td className="px-4 py-3 text-right">{row.perUnit.toFixed(0)} €</td>
                    <td className="px-4 py-3 text-right">{row.monthly.toLocaleString("fr-FR")} €</td>
                    <td className="px-4 py-3 text-right">{row.annual.toLocaleString("fr-FR")} €</td>
                  </tr>
                ))
              })()}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hypothèses */}
      <div>
        <h2 className="text-xl font-bold mb-4">Hypothèses scénario optimiste</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(() => {
            const i = SCENARIOS.optimiste
            const items = [
              { label: "Revenu/adhésion", value: `${i.revenuePerAdhesion} €` },
              { label: "Coût recruteur/jour", value: `${i.costPerRecruiter} €` },
              { label: "Productivité", value: `${i.adhesionsPerRecruiterPerDay}/jour` },
              { label: "Attrition 1M", value: `${(i.attritionRate1M * 100).toFixed(0)}%` },
              { label: "Attrition 12M", value: `${(i.attritionRate12M * 100).toFixed(0)}%` },
              { label: "Volume mensuel", value: `${i.adhesionsPerMonth} adhésions` },
              { label: "Coûts fixes", value: `${i.fixedCostsMonthly.toLocaleString("fr-FR")} €/mois` },
              { label: "Seuil pénalité", value: `${(i.penaltyThreshold * 100).toFixed(0)}%` },
              { label: "Pénalité/adhésion", value: `${i.penaltyPerAdhesion} €` },
            ]
            return items.map((item) => (
              <div key={item.label} className="p-3 rounded-lg border border-slate-200 bg-white/[0.02]">
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="font-medium mt-1">{item.value}</p>
              </div>
            ))
          })()}
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium">{value}</span>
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
