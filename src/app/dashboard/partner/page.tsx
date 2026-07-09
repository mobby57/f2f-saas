import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function PartnerDashboardPage() {
  const ctx = await getTenantContext()
  if (!ctx) redirect("/login")
  if (ctx.user.role !== "MANAGER") redirect("/dashboard")

  const orgId = ctx.user.organizationId
  if (!orgId) redirect("/dashboard")

  // Données parallèles
  const [
    organization,
    assignments,
    certification,
    plan,
    invoices,
    notifications,
    adhesionStats,
  ] = await Promise.all([
    prisma.organization.findUnique({
      where: { id: orgId },
      select: { name: true, email: true },
    }),
    prisma.contractAssignment.findMany({
      where: { organizationId: orgId, status: { in: ["ACTIVE", "ACCEPTED"] } },
      include: {
        contract: {
          select: { id: true, reference: true, clientName: true, msMargin: true, retrocession: true },
        },
      },
    }),
    prisma.certification.findFirst({
      where: { organizationId: orgId },
      orderBy: { evaluatedAt: "desc" },
    }),
    prisma.accompanimentPlan.findFirst({
      where: { organizationId: orgId },
      include: { steps: { orderBy: { order: "asc" } } },
    }),
    prisma.invoice.findMany({
      where: { organizationId: orgId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, number: true, status: true, totalGross: true, totalAgency: true, createdAt: true, paidAt: true },
    }),
    prisma.auditLog.findMany({
      where: { userId: ctx.user.id, action: { startsWith: "notification." } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.adhesion.count({
      where: { campaign: { organizationId: orgId }, status: "VALIDATED" },
    }),
  ])

  // Calculs
  const totalVolumeAssigned = assignments.reduce((s, a) => s + a.volumeAssigned, 0)
  const totalRealized = assignments.reduce((s, a) => s + a.volumeRealized, 0)
  const totalRetrocession = assignments.reduce(
    (s, a) => s + a.volumeRealized * (a.contract.retrocession || 230), 0
  )
  const progressPct = totalVolumeAssigned > 0 ? Math.round((totalRealized / totalVolumeAssigned) * 100) : 0

  // Plan d'accompagnement
  const planProgress = plan
    ? { done: plan.steps.filter((s) => s.status === "DONE").length, total: plan.steps.length }
    : null
  const planPct = planProgress && planProgress.total > 0
    ? Math.round((planProgress.done / planProgress.total) * 100)
    : 100

  // Prochaine étape
  const nextStep = plan?.steps.find((s) => s.status === "TODO" || s.status === "IN_PROGRESS")

  // Notifications parsées
  const parsedNotifs = notifications.map((n) => {
    let details: any = {}
    try { details = JSON.parse(n.details || "{}") } catch {}
    return { id: n.id, title: details.title, message: details.message, priority: details.priority, read: details.read, createdAt: n.createdAt }
  })

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Bonjour, {ctx.user.name} 👋
        </h1>
        <p className="text-slate-500 mt-1">
          {organization?.name} — Partenaire du réseau F2F Manager
        </p>
      </div>

      {/* KPIs principaux */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <KpiCard title="Contrats actifs" value={`${assignments.length}`} icon="📄" />
        <KpiCard title="Adhésions réalisées" value={`${totalRealized}`} subtitle={`/ ${totalVolumeAssigned} attribuées`} icon="📋" />
        <KpiCard title="Rétrocession totale" value={`${totalRetrocession.toLocaleString("fr-FR")} €`} icon="💰" />
        <KpiCard title="Certification" value={certification?.level || "En cours"} icon={certIcon(certification?.level)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contrats actifs */}
        <section className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-slate-700">Mes contrats actifs</h2>
            <span className="text-xs text-slate-400">{progressPct}% réalisé globalement</span>
          </div>
          {assignments.length === 0 ? (
            <p className="text-sm text-slate-400">Aucun contrat attribué pour le moment</p>
          ) : (
            <div className="space-y-3">
              {assignments.map((a) => {
                const pct = a.volumeAssigned > 0 ? Math.round((a.volumeRealized / a.volumeAssigned) * 100) : 0
                return (
                  <div key={a.id} className="p-3 bg-slate-50 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <p className="text-sm font-medium text-slate-700">{a.contract.clientName}</p>
                        <p className="text-xs text-slate-400">{a.contract.reference}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-800">{a.volumeRealized}/{a.volumeAssigned}</p>
                        <p className="text-xs text-slate-400">{pct}%</p>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full">
                      <div
                        className={`h-full rounded-full ${pct >= 80 ? "bg-emerald-500" : pct >= 50 ? "bg-blue-500" : "bg-amber-500"}`}
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Rétrocession : {(a.volumeRealized * (a.contract.retrocession || 230)).toLocaleString("fr-FR")} €
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Sidebar droite */}
        <div className="space-y-6">
          {/* Certification */}
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h2 className="font-semibold text-slate-700 mb-3">Ma certification</h2>
            {certification ? (
              <div className="text-center">
                <span className="text-4xl">{certIcon(certification.level)}</span>
                <p className="font-bold text-slate-800 mt-2">{certification.level}</p>
                <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                  {certification.survivalM3 !== null && (
                    <Metric label="Survie M3" value={`${(certification.survivalM3! * 100).toFixed(0)}%`} />
                  )}
                  {certification.survivalM6 !== null && (
                    <Metric label="Survie M6" value={`${(certification.survivalM6! * 100).toFixed(0)}%`} />
                  )}
                  {certification.auditScore !== null && (
                    <Metric label="Audit" value={`${certification.auditScore}/100`} />
                  )}
                  {certification.complianceRate !== null && (
                    <Metric label="Conformité" value={`${(certification.complianceRate! * 100).toFixed(0)}%`} />
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-3">
                  Valide jusqu'au {new Date(certification.validUntil).toLocaleDateString("fr-FR")}
                </p>
                <Link href="/dashboard/certification" className="text-xs text-blue-600 hover:underline mt-1 inline-block">
                  Voir les détails →
                </Link>
              </div>
            ) : (
              <p className="text-sm text-slate-400 text-center">En cours d'évaluation</p>
            )}
          </section>

          {/* Accompagnement */}
          {plan && planPct < 100 && (
            <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
              <h2 className="font-semibold text-slate-700 mb-3">Mon accompagnement</h2>
              <div className="flex items-center gap-3 mb-2">
                <div className="flex-1 h-2 bg-slate-100 rounded-full">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${planPct}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-slate-600">{planPct}%</span>
              </div>
              <p className="text-xs text-slate-400 mb-2">
                {planProgress!.done}/{planProgress!.total} étapes • Phase : {formatPhase(plan.phase)}
              </p>
              {nextStep && (
                <div className="bg-blue-50 rounded-lg p-3 mt-2">
                  <p className="text-xs text-blue-600 font-medium">Prochaine étape :</p>
                  <p className="text-sm text-blue-800">{nextStep.title}</p>
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Dernières factures + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Factures récentes */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-semibold text-slate-700">Dernières factures</h2>
            <Link href="/dashboard/billing" className="text-xs text-blue-600 hover:underline">
              Voir tout →
            </Link>
          </div>
          {invoices.length === 0 ? (
            <p className="text-sm text-slate-400">Aucune facture</p>
          ) : (
            <div className="space-y-2">
              {invoices.map((inv) => (
                <div key={inv.id} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                  <div>
                    <p className="text-sm text-slate-700">{inv.number}</p>
                    <p className="text-xs text-slate-400">{new Date(inv.createdAt).toLocaleDateString("fr-FR")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-700">{inv.totalAgency.toLocaleString("fr-FR")} €</p>
                    <InvoiceBadge status={inv.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Notifications */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h2 className="font-semibold text-slate-700 mb-3">Notifications</h2>
          {parsedNotifs.length === 0 ? (
            <p className="text-sm text-slate-400">Aucune notification</p>
          ) : (
            <div className="space-y-2">
              {parsedNotifs.map((n) => (
                <div
                  key={n.id}
                  className={`p-3 rounded-lg text-sm ${n.read ? "bg-slate-50" : "bg-blue-50 border border-blue-100"}`}
                >
                  <p className={`font-medium ${n.read ? "text-slate-600" : "text-blue-800"}`}>{n.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{n.message}</p>
                  <p className="text-xs text-slate-300 mt-1">
                    {new Date(n.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function KpiCard({ title, value, subtitle, icon }: { title: string; value: string; subtitle?: string; icon: string }) {
  return (
    <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg">{icon}</span>
        <p className="text-xs text-slate-500">{title}</p>
      </div>
      <p className="text-xl font-bold text-slate-800">{value}</p>
      {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-50 rounded p-2 text-center">
      <p className="text-slate-400 text-[10px]">{label}</p>
      <p className="font-semibold text-slate-700 text-sm">{value}</p>
    </div>
  )
}

function InvoiceBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    DRAFT: "text-slate-500",
    ISSUED: "text-blue-600",
    PAID: "text-emerald-600",
    CANCELLED: "text-red-500",
  }
  const labels: Record<string, string> = {
    DRAFT: "Brouillon",
    ISSUED: "Émise",
    PAID: "Payée",
    CANCELLED: "Annulée",
  }
  return <span className={`text-xs font-medium ${styles[status] || ""}`}>{labels[status] || status}</span>
}

function certIcon(level: string | null | undefined): string {
  const icons: Record<string, string> = { BRONZE: "🥉", SILVER: "🥈", GOLD: "🥇", PLATINUM: "💎" }
  return icons[level || ""] || "🏅"
}

function formatPhase(phase: string): string {
  const map: Record<string, string> = {
    ONBOARDING: "Intégration",
    TRAINING: "Formation",
    SUPERVISED: "Supervisé",
    AUTONOMOUS: "Autonome",
    CERTIFIED: "Certifié",
  }
  return map[phase] || phase
}
