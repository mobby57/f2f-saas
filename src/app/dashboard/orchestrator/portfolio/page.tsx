import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function PortfolioPage() {
  const ctx = await getTenantContext()
  if (!ctx || ctx.user.role !== "ADMIN") redirect("/dashboard")

  const [organizations, certifications, plans] = await Promise.all([
    prisma.organization.findMany({
      include: {
        contractAssignments: {
          select: { status: true, volumeAssigned: true, volumeRealized: true },
        },
        _count: { select: { users: true, campaigns: true } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.certification.findMany({ orderBy: { evaluatedAt: "desc" } }),
    prisma.accompanimentPlan.findMany({
      include: { steps: { select: { status: true, title: true, order: true } } },
    }),
  ])

  // Maps
  const certByOrg = new Map<string, (typeof certifications)[0]>()
  for (const c of certifications) {
    if (!certByOrg.has(c.organizationId)) certByOrg.set(c.organizationId, c)
  }
  const planByOrg = new Map<string, (typeof plans)[0]>()
  for (const p of plans) planByOrg.set(p.organizationId, p)

  const portfolio = organizations.map((org) => {
    const cert = certByOrg.get(org.id)
    const plan = planByOrg.get(org.id)

    const activeAssignments = org.contractAssignments.filter(
      (a) => a.status === "ACTIVE" || a.status === "ACCEPTED"
    )
    const totalRealized = org.contractAssignments.reduce((s, a) => s + a.volumeRealized, 0)
    const totalAssigned = org.contractAssignments.reduce((s, a) => s + a.volumeAssigned, 0)

    const planSteps = plan?.steps ?? []
    const done = planSteps.filter((s) => s.status === "DONE").length
    const total = planSteps.length
    const planPct = total > 0 ? Math.round((done / total) * 100) : null
    const nextStep = planSteps
      .sort((a, b) => a.order - b.order)
      .find((s) => s.status === "TODO" || s.status === "IN_PROGRESS")

    // Alertes
    const alerts: string[] = []
    if (plan && planSteps.some((s) => s.status === "IN_PROGRESS") && planPct !== null && planPct < 30)
      alerts.push("Accompagnement bloqué")
    if (cert && new Date(cert.validUntil) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000))
      alerts.push("Certification expire bientôt")
    if (activeAssignments.length === 0 && org._count.campaigns > 0)
      alerts.push("Aucun contrat actif")

    return {
      id: org.id,
      name: org.name,
      email: org.email,
      phase: plan?.phase ?? null,
      planId: plan?.id ?? null,
      planPct,
      done,
      total,
      nextStep: nextStep?.title ?? null,
      certification: cert?.level ?? null,
      certValidUntil: cert?.validUntil ?? null,
      survivalM3: cert?.survivalM3 ?? null,
      activeContracts: activeAssignments.length,
      totalRealized,
      totalAssigned,
      userCount: org._count.users,
      alerts,
    }
  })

  // Tri : alertes d'abord, puis par phase
  const phaseOrder: Record<string, number> = {
    ONBOARDING: 0, TRAINING: 1, SUPERVISED: 2, AUTONOMOUS: 3, CERTIFIED: 4,
  }
  portfolio.sort((a, b) => {
    if (a.alerts.length !== b.alerts.length) return b.alerts.length - a.alerts.length
    return (phaseOrder[a.phase ?? ""] ?? 5) - (phaseOrder[b.phase ?? ""] ?? 5)
  })

  const withAlerts = portfolio.filter((p) => p.alerts.length > 0)
  const phases = ["ONBOARDING", "TRAINING", "SUPERVISED", "AUTONOMOUS", "CERTIFIED"]

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Portefeuille PME</h1>
          <p className="text-slate-500 text-sm mt-1">
            {portfolio.length} partenaires · {withAlerts.length} alerte{withAlerts.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/dashboard/orchestrator/accompaniment"
            className="text-sm px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            Plans détaillés →
          </Link>
          <Link
            href="/dashboard/orchestrator/applications"
            className="text-sm px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            + Candidature
          </Link>
        </div>
      </div>

      {/* KPIs réseau */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <KpiCard label="Total PME" value={portfolio.length} />
        {phases.map((ph) => (
          <KpiCard
            key={ph}
            label={phaseLabel(ph)}
            value={portfolio.filter((p) => p.phase === ph).length}
            color={phaseColor(ph)}
          />
        ))}
      </div>

      {/* Alertes */}
      {withAlerts.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-red-600 mb-3 flex items-center gap-2">
            <span>⚠️</span> Nécessite attention ({withAlerts.length})
          </h2>
          <div className="space-y-2">
            {withAlerts.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between bg-red-50 border border-red-100 rounded-xl px-5 py-3"
              >
                <div className="flex items-center gap-4">
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{p.name}</p>
                    {p.phase && <PhaseBadge phase={p.phase} />}
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {p.alerts.map((a) => (
                      <span key={a} className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  {p.planId && (
                    <Link
                      href={`/dashboard/orchestrator/accompaniment/${p.planId}`}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Voir plan →
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tableau portefeuille */}
      <section>
        <h2 className="text-sm font-semibold text-slate-600 mb-3">Tous les partenaires</h2>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500 uppercase tracking-wide">
                <th className="text-left px-4 py-3">PME</th>
                <th className="text-left px-4 py-3">Phase</th>
                <th className="text-left px-4 py-3">Accompagnement</th>
                <th className="text-left px-4 py-3">Certification</th>
                <th className="text-right px-4 py-3">Adhésions</th>
                <th className="text-right px-4 py-3">Survie M3</th>
                <th className="text-left px-4 py-3">Prochaine étape</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {portfolio.map((p) => (
                <tr key={p.id} className={`hover:bg-slate-50 transition-colors ${p.alerts.length > 0 ? "bg-red-50/30" : ""}`}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{p.name}</p>
                    {p.email && <p className="text-xs text-slate-400">{p.email}</p>}
                  </td>
                  <td className="px-4 py-3">
                    {p.phase ? <PhaseBadge phase={p.phase} /> : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    {p.planPct !== null ? (
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-slate-100 rounded-full">
                          <div
                            className={`h-full rounded-full ${p.planPct === 100 ? "bg-emerald-500" : p.planPct > 50 ? "bg-blue-500" : "bg-amber-500"}`}
                            style={{ width: `${p.planPct}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-500">{p.planPct}%</span>
                      </div>
                    ) : (
                      <span className="text-slate-300 text-xs">Aucun plan</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {p.certification ? <CertBadge level={p.certification} /> : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="font-medium text-slate-700">{p.totalRealized}</span>
                    {p.totalAssigned > 0 && (
                      <span className="text-slate-400 text-xs"> / {p.totalAssigned}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {p.survivalM3 !== null ? (
                      <span className={`font-medium ${p.survivalM3 >= 0.8 ? "text-emerald-600" : p.survivalM3 >= 0.6 ? "text-amber-600" : "text-red-600"}`}>
                        {(p.survivalM3 * 100).toFixed(0)}%
                      </span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 max-w-[180px]">
                    {p.nextStep ? (
                      <span className="text-xs text-slate-600 truncate block">{p.nextStep}</span>
                    ) : p.planPct === 100 ? (
                      <span className="text-xs text-emerald-600">✅ Terminé</span>
                    ) : (
                      <span className="text-slate-300 text-xs">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex gap-2 justify-end">
                      {p.planId && (
                        <Link
                          href={`/dashboard/orchestrator/accompaniment/${p.planId}`}
                          className="text-xs text-blue-600 hover:underline whitespace-nowrap"
                        >
                          Plan →
                        </Link>
                      )}
                      <Link
                        href={`/dashboard/orchestrator/partners`}
                        className="text-xs text-slate-400 hover:text-slate-600 whitespace-nowrap"
                      >
                        Réseau
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {portfolio.length === 0 && (
            <div className="text-center py-12 text-slate-400">
              <p>Aucun partenaire dans le réseau</p>
            </div>
          )}
        </div>
      </section>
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
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${styles[phase] ?? ""}`}>
      {phaseLabel(phase)}
    </span>
  )
}

function CertBadge({ level }: { level: string }) {
  const styles: Record<string, string> = {
    BRONZE: "bg-orange-100 text-orange-800",
    SILVER: "bg-slate-100 text-slate-700",
    GOLD: "bg-yellow-100 text-yellow-800",
    PLATINUM: "bg-indigo-100 text-indigo-800",
  }
  const icons: Record<string, string> = { BRONZE: "🥉", SILVER: "🥈", GOLD: "🥇", PLATINUM: "💎" }
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${styles[level] ?? ""}`}>
      {icons[level]} {level}
    </span>
  )
}

function KpiCard({ label, value, color }: { label: string; value: number; color?: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 text-center">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-xl font-bold ${color ?? "text-slate-800"}`}>{value}</p>
    </div>
  )
}

function phaseLabel(phase: string): string {
  const map: Record<string, string> = {
    ONBOARDING: "Intégration",
    TRAINING: "Formation",
    SUPERVISED: "Supervisé",
    AUTONOMOUS: "Autonome",
    CERTIFIED: "Certifié",
  }
  return map[phase] ?? phase
}

function phaseColor(phase: string): string {
  const map: Record<string, string> = {
    ONBOARDING: "text-blue-600",
    TRAINING: "text-indigo-600",
    SUPERVISED: "text-amber-600",
    AUTONOMOUS: "text-emerald-600",
    CERTIFIED: "text-green-700",
  }
  return map[phase] ?? "text-slate-800"
}
