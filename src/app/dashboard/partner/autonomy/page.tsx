import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"
import { evaluatePartnerAutonomy } from "@/lib/transparency.service"

/**
 * Page Score d'autonomie — vue MANAGER
 * Montre la progression du partenaire vers l'indépendance.
 */
export default async function AutonomyPage() {
  const ctx = await getTenantContext()
  if (!ctx) redirect("/login")
  if (ctx.user.role !== "MANAGER" || !ctx.user.organizationId) redirect("/dashboard")

  const autonomy = await evaluatePartnerAutonomy(ctx.user.organizationId)

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Score d'autonomie</h1>
        <p className="text-slate-500 text-sm mt-1">
          Votre progression vers l'indépendance opérationnelle
        </p>
      </div>

      {/* Score global */}
      <div className={`p-6 rounded-xl border-2 ${autonomy.ready ? "border-green-200 bg-green-50" : "border-slate-200 bg-white"}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-4xl font-bold text-slate-800">{autonomy.score}%</p>
            <p className={`text-sm mt-1 ${autonomy.ready ? "text-green-700 font-semibold" : "text-slate-500"}`}>
              {autonomy.ready ? "✅ Prêt pour l'autonomie" : "En progression"}
            </p>
          </div>
          <div className="w-24 h-24 relative">
            <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 36 36">
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="3"
              />
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke={autonomy.ready ? "#16a34a" : "#2563eb"}
                strokeWidth="3"
                strokeDasharray={`${autonomy.score}, 100`}
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Critères */}
      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-4">Critères d'autonomie (6)</h2>
        <div className="space-y-3">
          {autonomy.criteria.map((c, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
              <div className="flex items-center gap-3">
                <span className="text-lg">{c.met ? "✅" : "⬜"}</span>
                <div>
                  <p className="text-sm font-medium text-slate-700">{c.name}</p>
                  <p className="text-xs text-slate-400">{c.detail}</p>
                </div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.met ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                {c.met ? "Validé" : "En cours"}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Recommendation */}
      <section className="bg-blue-50 rounded-xl border border-blue-100 p-5">
        <p className="text-sm text-blue-800 font-medium mb-1">💡 Recommandation</p>
        <p className="text-sm text-blue-700">{autonomy.recommendation}</p>
      </section>

      {/* Ce que l'autonomie signifie */}
      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-3">Que signifie l'autonomie ?</h2>
        <div className="space-y-2 text-sm text-slate-600">
          <p>Quand votre score atteint 100%, vous pouvez :</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Opérer avec une supervision minimale de MS Conseil</li>
            <li>Être proposé en priorité pour les contrats premium (Gold+)</li>
            <li>Accéder au benchmark réseau complet</li>
            <li>À terme : contractualiser directement avec certaines ONG (avec label F2F Manager)</li>
            <li>Bénéficier du palier de rétrocession le plus élevé</li>
          </ul>
          <p className="text-xs text-slate-400 mt-3">
            L'autonomie ne signifie pas la sortie du réseau. Vous restez sur la plateforme
            (données, certification, benchmark) mais avec une liberté opérationnelle accrue.
          </p>
        </div>
      </section>
    </div>
  )
}
