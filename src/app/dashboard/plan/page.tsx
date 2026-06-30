import { generateProjection2027, getAnnualSummary, PLAN_2027 } from "@/lib/plan2027"

export default function PlanPage() {
  const projection = generateProjection2027()
  const summary = getAnnualSummary()

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Plan Opérationnel 2027</h1>
        <p className="text-gray-400 mt-1">
          {summary.campaigns} campagnes · {summary.totalPA.toLocaleString("fr-FR")} PA · {summary.totalRevenue.toLocaleString("fr-FR")} € CA
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="PA Total 2027" value={summary.totalPA.toLocaleString("fr-FR")} />
        <Stat label="CA Brut" value={`${summary.totalRevenue.toLocaleString("fr-FR")} €`} />
        <Stat label="Marge Agence" value={`${summary.totalMargin.toLocaleString("fr-FR")} €`} />
        <Stat label="PA/mois moyen" value={`${summary.avgMonthlyPA}`} />
      </div>

      {/* Campagnes */}
      <div>
        <h2 className="text-xl font-bold mb-4">Campagnes</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PLAN_2027.map((c) => {
            const months = c.endMonth - c.startMonth + 1
            const monthlyTarget = Math.round(c.targetPA / months)
            return (
              <div key={c.name} className="p-5 rounded-xl border border-white/10 bg-white/[0.03]">
                <h3 className="font-bold">{c.name}</h3>
                <p className="text-sm text-gray-400 mt-1">{c.client}</p>
                <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
                  <div>
                    <p className="text-gray-500">Objectif</p>
                    <p className="font-bold">{c.targetPA.toLocaleString("fr-FR")} PA</p>
                  </div>
                  <div>
                    <p className="text-gray-500">PA/mois</p>
                    <p className="font-bold">{monthlyTarget}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Période</p>
                    <p className="font-medium">M{c.startMonth} → M{c.endMonth}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">CA brut</p>
                    <p className="font-bold">{(c.targetPA * c.revenuePerPA).toLocaleString("fr-FR")} €</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Projection mensuelle */}
      <div>
        <h2 className="text-xl font-bold mb-4">Projection mensuelle</h2>

        {/* Mobile */}
        <div className="block lg:hidden space-y-3">
          {projection.map((m) => (
            <div key={m.month} className="p-4 rounded-xl border border-white/10 bg-white/[0.02]">
              <div className="flex justify-between items-center">
                <span className="font-medium">{m.monthLabel}</span>
                <span className="text-sm font-bold">{m.totalPA} PA</span>
              </div>
              <div className="flex gap-3 mt-2 text-xs text-gray-400">
                <span>GP: {m.greenpeace}</span>
                <span>MdM: {m.mdm}</span>
                <span>CA: {m.totalRevenue.toLocaleString("fr-FR")} €</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${(m.totalPA / 300) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Desktop */}
        <div className="hidden lg:block rounded-xl border border-white/10 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-white/5">
              <tr className="text-left text-gray-400">
                <th className="px-4 py-3">Mois</th>
                <th className="px-4 py-3 text-right">Greenpeace</th>
                <th className="px-4 py-3 text-right">MdM</th>
                <th className="px-4 py-3 text-right">Total PA</th>
                <th className="px-4 py-3 text-right">CA mois</th>
                <th className="px-4 py-3 text-right">Marge mois</th>
                <th className="px-4 py-3 text-right">Cumul PA</th>
                <th className="px-4 py-3 text-right">Cumul CA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {projection.map((m) => (
                <tr key={m.month} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-medium">{m.monthLabel}</td>
                  <td className="px-4 py-3 text-right">{m.greenpeace}</td>
                  <td className="px-4 py-3 text-right">{m.mdm || <span className="text-gray-600">—</span>}</td>
                  <td className="px-4 py-3 text-right font-bold">{m.totalPA}</td>
                  <td className="px-4 py-3 text-right">{m.totalRevenue.toLocaleString("fr-FR")} €</td>
                  <td className="px-4 py-3 text-right text-green-400">{m.totalMargin.toLocaleString("fr-FR")} €</td>
                  <td className="px-4 py-3 text-right text-gray-400">{m.cumulPA.toLocaleString("fr-FR")}</td>
                  <td className="px-4 py-3 text-right text-gray-400">{m.cumulRevenue.toLocaleString("fr-FR")} €</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-white/5 font-bold">
              <tr>
                <td className="px-4 py-3">TOTAL</td>
                <td className="px-4 py-3 text-right">1 500</td>
                <td className="px-4 py-3 text-right">1 500</td>
                <td className="px-4 py-3 text-right">{summary.totalPA.toLocaleString("fr-FR")}</td>
                <td className="px-4 py-3 text-right">{summary.totalRevenue.toLocaleString("fr-FR")} €</td>
                <td className="px-4 py-3 text-right text-green-400">{summary.totalMargin.toLocaleString("fr-FR")} €</td>
                <td className="px-4 py-3 text-right">—</td>
                <td className="px-4 py-3 text-right">—</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Hypothèses */}
      <div className="p-5 rounded-xl border border-white/10 bg-white/[0.02]">
        <h3 className="font-bold mb-3">Hypothèses</h3>
        <ul className="space-y-1 text-sm text-gray-400">
          <li>• 260 € HT / PA validé (230 € ONG + 30 € marge pilotage)</li>
          <li>• Greenpeace : 125 PA/mois (12 mois, jan → déc 2027)</li>
          <li>• Médecins du Monde : 167 PA/mois (9 mois, avr → déc 2027)</li>
          <li>• Attrition non comptabilisée dans cette projection (worst case)</li>
          <li>• Équipe terrain : 6-8 recruteurs pour 125 PA/mois, 8-10 pour 167 PA/mois</li>
        </ul>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-4 lg:p-5 rounded-xl border border-white/10 bg-white/[0.03]">
      <p className="text-xs lg:text-sm text-gray-400">{label}</p>
      <p className="text-lg lg:text-2xl font-bold mt-1">{value}</p>
    </div>
  )
}
