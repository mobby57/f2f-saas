import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function AccompanimentPage() {
  const ctx = await getTenantContext()
  if (!ctx || ctx.user.role !== "ADMIN") redirect("/dashboard")

  const plans = await prisma.accompanimentPlan.findMany({
    include: {
      organization: { select: { id: true, name: true, email: true } },
      steps: { orderBy: { order: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  })

  const enriched = plans.map((plan) => {
    const total = plan.steps.length
    const done = plan.steps.filter((s) => s.status === "DONE").length
    return { ...plan, progress: total > 0 ? Math.round((done / total) * 100) : 0, done, total }
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Accompagnement partenaires</h1>
        <p className="text-slate-500 text-sm mt-1">Suivi de la montée en compétence des PME du réseau</p>
      </div>

      {/* Vue d'ensemble */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {enriched.map((plan) => (
          <Link
            key={plan.id}
            href={`/dashboard/orchestrator/accompaniment/${plan.id}`}
            className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:border-blue-300 hover:shadow-md transition-all"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="font-semibold text-slate-800">{plan.organization.name}</p>
                <PhaseBadge phase={plan.phase} />
              </div>
              <span className="text-lg font-bold text-slate-700">{plan.progress}%</span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 bg-slate-100 rounded-full mb-2">
              <div
                className={`h-full rounded-full transition-all ${
                  plan.progress === 100 ? "bg-emerald-500" : plan.progress > 50 ? "bg-blue-500" : "bg-amber-500"
                }`}
                style={{ width: `${plan.progress}%` }}
              />
            </div>

            <p className="text-xs text-slate-400">
              {plan.done}/{plan.total} étapes complétées
            </p>

            {/* Prochaine étape */}
            {(() => {
              const next = plan.steps.find((s) => s.status === "TODO" || s.status === "IN_PROGRESS")
              if (!next) return null
              return (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <p className="text-xs text-slate-500">Prochaine étape :</p>
                  <p className="text-sm text-slate-700 font-medium">{next.title}</p>
                </div>
              )
            })()}
          </Link>
        ))}
      </div>

      {enriched.length === 0 && (
        <div className="text-center py-12 text-slate-400">
          <p>Aucun plan d'accompagnement en cours</p>
          <p className="text-sm mt-1">Approuvez une candidature pour démarrer</p>
        </div>
      )}
    </div>
  )
}

function PhaseBadge({ phase }: { phase: string }) {
  const styles: Record<string, string> = {
    ONBOARDING: "bg-blue-100 text-blue-700",
    TRAINING: "bg-indigo-100 text-indigo-700",
    SUPERVISED: "bg-amber-100 text-amber-700",
    AUTONOMOUS: "bg-emerald-100 text-emerald-700",
    CERTIFIED: "bg-green-100 text-green-800",
  }
  const labels: Record<string, string> = {
    ONBOARDING: "Intégration",
    TRAINING: "Formation",
    SUPERVISED: "Supervisé",
    AUTONOMOUS: "Autonome",
    CERTIFIED: "Certifié",
  }
  return (
    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${styles[phase] || ""}`}>
      {labels[phase] || phase}
    </span>
  )
}
