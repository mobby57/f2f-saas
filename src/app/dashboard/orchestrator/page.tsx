import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function OrchestratorPage() {
  const ctx = await getTenantContext()
  if (!ctx || ctx.user.role !== "ADMIN") redirect("/dashboard")

  const [
    contracts,
    activeContracts,
    partners,
    applications,
    plans,
    allContracts,
  ] = await Promise.all([
    prisma.contract.count(),
    prisma.contract.findMany({
      where: { status: { in: ["SIGNED", "IN_PROGRESS"] } },
      include: {
        assignments: { include: { organization: { select: { name: true } } } },
      },
      orderBy: { startDate: "desc" },
      take: 10,
    }),
    prisma.organization.count(),
    prisma.partnerApplication.count({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW", "INTERVIEW"] } } }),
    prisma.accompanimentPlan.findMany({
      where: { phase: { not: "CERTIFIED" } },
      include: {
        organization: { select: { name: true } },
        steps: true,
      },
    }),
    prisma.contract.findMany({
      select: { status: true },
    }),
  ])

  // Stats contrats actifs
  const totalVolumeCible = activeContracts.reduce((sum, c) => sum + c.volumeTarget, 0)
  const totalRealise = activeContracts.reduce(
    (sum, c) => sum + c.assignments.reduce((s, a) => s + a.volumeRealized, 0),
    0
  )
  const caTotal = activeContracts.reduce(
    (sum, c) => sum + c.assignments.reduce((s, a) => s + a.volumeRealized, 0) * c.msMargin,
    0
  )

  // Plans en cours
  const plansEnCours = plans.map((p) => {
    const done = p.steps.filter((s) => s.status === "DONE").length
    const total = p.steps.length
    return { name: p.organization.name, progress: total > 0 ? Math.round((done / total) * 100) : 0, phase: p.phase }
  })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800">
          🎛️ Orchestrateur MS Conseil
        </h1>
        <p className="text-slate-500 mt-1">
          Vue réseau — contrats, partenaires, qualité
        </p>
      </div>

      {/* KPIs principaux */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard title="Contrats actifs" value={`${activeContracts.length}`} color="blue" />
        <KpiCard title="Volume cible" value={`${totalVolumeCible}`} subtitle="adhésions" color="indigo" />
        <KpiCard title="Réalisé" value={`${totalRealise}`} subtitle={`${totalVolumeCible > 0 ? Math.round((totalRealise / totalVolumeCible) * 100) : 0}%`} color="emerald" />
        <KpiCard title="Marge MS" value={`${caTotal.toLocaleString("fr-FR")} €`} color="amber" />
        <KpiCard title="Candidatures" value={`${applications}`} subtitle="en attente" color="purple" />
      </div>

      {/* Pipeline contrats */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h2 className="font-semibold text-slate-700 mb-4">Pipeline contrats</h2>
        <div className="flex gap-2 overflow-x-auto">
          {(["DRAFT", "PROPOSED", "SIGNED", "IN_PROGRESS", "COMPLETED"] as const).map((stage) => {
            const count = allContracts.filter((c) => c.status === stage).length
            const stageLabels: Record<string, string> = {
              DRAFT: "Brouillon", PROPOSED: "Proposé", SIGNED: "Signé", IN_PROGRESS: "En cours", COMPLETED: "Terminé",
            }
            const stageColors: Record<string, string> = {
              DRAFT: "bg-slate-100 border-slate-300", PROPOSED: "bg-blue-50 border-blue-300",
              SIGNED: "bg-emerald-50 border-emerald-300", IN_PROGRESS: "bg-indigo-50 border-indigo-300",
              COMPLETED: "bg-green-50 border-green-300",
            }
            return (
              <div key={stage} className={`flex-1 min-w-[120px] p-3 rounded-lg border-2 text-center ${stageColors[stage]}`}>
                <p className="text-2xl font-bold text-slate-800">{count}</p>
                <p className="text-xs text-slate-500 mt-1">{stageLabels[stage]}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Contrats actifs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-slate-700">Contrats en cours</h2>
            <Link href="/dashboard/orchestrator/contracts" className="text-sm text-blue-600 hover:underline">
              Voir tous →
            </Link>
          </div>
          {activeContracts.length === 0 ? (
            <p className="text-slate-400 text-sm">Aucun contrat actif</p>
          ) : (
            <div className="space-y-3">
              {activeContracts.map((c) => {
                const realized = c.assignments.reduce((s, a) => s + a.volumeRealized, 0)
                const pct = c.volumeTarget > 0 ? Math.round((realized / c.volumeTarget) * 100) : 0
                return (
                  <div key={c.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                    <div>
                      <p className="font-medium text-slate-700 text-sm">{c.clientName}</p>
                      <p className="text-xs text-slate-400">{c.reference} — {c.assignments.length} partenaire(s)</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-700">{realized}/{c.volumeTarget}</p>
                      <div className="w-24 h-1.5 bg-slate-100 rounded-full mt-1">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{ width: `${Math.min(pct, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Accompagnement en cours */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-slate-700">Accompagnement PME</h2>
            <Link href="/dashboard/orchestrator/accompaniment" className="text-sm text-blue-600 hover:underline">
              Voir tous →
            </Link>
          </div>
          {plansEnCours.length === 0 ? (
            <p className="text-slate-400 text-sm">Tous les partenaires sont certifiés</p>
          ) : (
            <div className="space-y-3">
              {plansEnCours.map((p, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                  <div>
                    <p className="font-medium text-slate-700 text-sm">{p.name}</p>
                    <p className="text-xs text-slate-400">{formatPhase(p.phase)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-slate-100 rounded-full">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${p.progress}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-600">{p.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Actions rapides */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ActionCard
          href="/dashboard/orchestrator/contracts/new"
          title="Nouveau contrat"
          description="Créer un contrat avec une ONG"
          icon="📄"
        />
        <ActionCard
          href="/dashboard/orchestrator/applications"
          title="Candidatures"
          description={`${applications} en attente de traitement`}
          icon="📋"
        />
        <ActionCard
          href="/dashboard/orchestrator/partners"
          title="Réseau partenaires"
          description={`${partners} organisations`}
          icon="🤝"
        />
      </div>
    </div>
  )
}

function KpiCard({ title, value, subtitle, color }: { title: string; value: string; subtitle?: string; color: string }) {
  const colors: Record<string, string> = {
    blue: "border-l-blue-500",
    emerald: "border-l-emerald-500",
    amber: "border-l-amber-500",
    indigo: "border-l-indigo-500",
    purple: "border-l-purple-500",
  }
  return (
    <div className={`p-4 bg-white rounded-xl border border-slate-200 border-l-4 shadow-sm ${colors[color] || ""}`}>
      <p className="text-xs text-slate-500 uppercase tracking-wide">{title}</p>
      <p className="text-xl font-bold text-slate-800 mt-1">{value}</p>
      {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
    </div>
  )
}

function ActionCard({ href, title, description, icon }: { href: string; title: string; description: string; icon: string }) {
  return (
    <Link
      href={href}
      className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 hover:shadow-md transition-all group"
    >
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <p className="font-medium text-slate-700 group-hover:text-blue-700">{title}</p>
          <p className="text-xs text-slate-400">{description}</p>
        </div>
      </div>
    </Link>
  )
}

function formatPhase(phase: string) {
  const map: Record<string, string> = {
    ONBOARDING: "Intégration",
    TRAINING: "Formation",
    SUPERVISED: "Supervisé",
    AUTONOMOUS: "Autonome",
    CERTIFIED: "Certifié",
  }
  return map[phase] || phase
}
