import { PLANS, ADDONS, simulatePricing, computeSaaSMetrics } from "@/lib/pricing"

export default function PricingPage() {
  const sim = simulatePricing("pro", 100, 12, ["quality_engine"])
  const metrics = computeSaaSMetrics(10, 499, 300, 149)

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pricing SaaS</h1>
        <p className="text-slate-500 mt-1">Modèle de tarification et projection revenus</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PLANS.map((plan) => (
          <div key={plan.id} className={`p-6 rounded-xl border ${plan.id === "pro" ? "border-blue-500/50 bg-blue-500/5" : "border-slate-200 bg-white/[0.02]"}`}>
            <h3 className="text-lg font-bold">{plan.name}</h3>
            <p className="text-sm text-slate-500 mt-1">{plan.description}</p>
            <div className="mt-4">
              <span className="text-3xl font-bold">{plan.monthlyFee} €</span>
              <span className="text-slate-500">/mois</span>
            </div>
            <p className="text-sm text-slate-500 mt-1">+ {plan.commissionPerAdhesion} €/adhésion</p>
            <ul className="mt-4 space-y-2 text-sm">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <span className="text-green-400">✓</span>
                  <span className="text-slate-600">{f}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4">Modules optionnels</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ADDONS.map((addon) => (
            <div key={addon.id} className="p-4 rounded-xl border border-slate-200 bg-white/[0.02]">
              <div className="flex justify-between items-start">
                <h4 className="font-medium">{addon.name}</h4>
                <span className="text-sm text-blue-400">+{addon.monthlyFee} €/mois</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">{addon.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4">Simulation : Pro + Quality Engine (100 adhésions/mois)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Stat label="MRR SaaS" value={`${(sim.plan.monthlyFee + sim.addonsMonthly).toLocaleString("fr-FR")} €`} />
          <Stat label="Commissions/mois" value={`${(sim.plan.commissionPerAdhesion * sim.monthlyAdhesions).toLocaleString("fr-FR")} €`} />
          <Stat label="Revenu annuel" value={`${sim.totalRevenue.toLocaleString("fr-FR")} €`} />
          <Stat label="LTV 12 mois" value={`${sim.ltv12Months.toLocaleString("fr-FR")} €`} />
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4">Métriques SaaS (10 clients)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Stat label="MRR total" value={`${metrics.mrr.toLocaleString("fr-FR")} €`} />
          <Stat label="ARR" value={`${metrics.arr.toLocaleString("fr-FR")} €`} />
          <Stat label="LTV/CAC" value={`${metrics.ltvCacRatio.toFixed(1)}x`} />
          <Stat label="Payback" value={`${metrics.paybackMonths.toFixed(1)} mois`} />
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-5 rounded-xl border border-slate-200 bg-white">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-xl font-bold mt-1">{value}</p>
    </div>
  )
}
