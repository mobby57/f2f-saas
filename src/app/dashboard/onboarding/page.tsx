import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function OnboardingDashboardPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  // Récupérer les KPIs d'onboarding
  const now = new Date()
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

  const [
    totalInProgress,
    totalSigned,
    totalFirstDebitOk,
    totalFirstDebitFailed,
    totalRecovered,
    totalLost,
    pendingActions,
    recentOnboardings,
    avgDays,
  ] = await Promise.all([
    prisma.donorOnboarding.count({
      where: {
        status: {
          in: ["SIGNED", "CONFIRMATION_SENT", "WELCOME_CALLED", "KIT_SENT", "REMINDER_SENT"],
        },
      },
    }),
    prisma.donorOnboarding.count({
      where: { signedAt: { gte: thirtyDaysAgo } },
    }),
    prisma.donorOnboarding.count({
      where: { status: "FIRST_DEBIT_OK", firstDebitAt: { gte: thirtyDaysAgo } },
    }),
    prisma.donorOnboarding.count({
      where: { status: "FIRST_DEBIT_FAILED", firstDebitAt: { gte: thirtyDaysAgo } },
    }),
    prisma.donorOnboarding.count({
      where: { status: "RECOVERED" },
    }),
    prisma.donorOnboarding.count({
      where: { status: "LOST", updatedAt: { gte: thirtyDaysAgo } },
    }),
    prisma.onboardingStep.count({
      where: { status: "SCHEDULED", scheduledAt: { lte: now } },
    }),
    prisma.donorOnboarding.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        adhesion: {
          select: {
            donorFirstName: true,
            donorLastName: true,
            donorEmail: true,
            monthlyAmount: true,
            campaign: { select: { name: true } },
            recruiter: { select: { name: true } },
          },
        },
        steps: {
          where: { status: "SCHEDULED" },
          orderBy: { scheduledAt: "asc" },
          take: 1,
        },
      },
    }),
    prisma.donorOnboarding.aggregate({
      where: { daysToFirstDebit: { not: null } },
      _avg: { daysToFirstDebit: true },
    }),
  ])

  const conversionRate =
    totalSigned > 0
      ? Math.round(((totalFirstDebitOk + totalRecovered) / totalSigned) * 100)
      : 0

  const firstDebitSuccessRate =
    totalFirstDebitOk + totalFirstDebitFailed > 0
      ? Math.round(
          (totalFirstDebitOk / (totalFirstDebitOk + totalFirstDebitFailed)) * 100
        )
      : 0

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Suivi Onboarding Donateurs
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            De l&apos;accord terrain au premier prélèvement réussi
          </p>
        </div>
        {pendingActions > 0 && (
          <div className="px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20">
            <span className="text-sm text-amber-400">
              ⚡ {pendingActions} action{pendingActions > 1 ? "s" : ""} en attente
            </span>
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          title="En cours"
          value={String(totalInProgress)}
          subtitle="Onboardings actifs"
          icon="🔄"
        />
        <KpiCard
          title="Conversion"
          value={`${conversionRate}%`}
          subtitle="Signature → 1er prélèvement"
          icon="📈"
          highlight={conversionRate >= 90}
          alert={conversionRate < 70}
        />
        <KpiCard
          title="Succès 1er prélèvement"
          value={`${firstDebitSuccessRate}%`}
          subtitle={`${totalFirstDebitOk} réussis / ${totalFirstDebitFailed} échoués`}
          icon="💳"
          highlight={firstDebitSuccessRate >= 95}
          alert={firstDebitSuccessRate < 90}
        />
        <KpiCard
          title="Délai moyen"
          value={`${Math.round(avgDays._avg.daysToFirstDebit ?? 0)}j`}
          subtitle="Signature → Prélèvement"
          icon="⏱️"
        />
        <KpiCard
          title="Perdus (30j)"
          value={String(totalLost)}
          subtitle={`${totalRecovered} récupéré${totalRecovered > 1 ? "s" : ""}`}
          icon="⚠️"
          alert={totalLost > 5}
        />
      </div>

      {/* Funnel visuel */}
      <div className="border border-slate-200 rounded-xl p-6 bg-white/[0.02]">
        <h2 className="text-sm font-medium mb-4">Funnel d&apos;onboarding (30 derniers jours)</h2>
        <FunnelBar
          stages={[
            { label: "Signés", count: totalSigned, color: "bg-blue-500" },
            { label: "1er prélèvement OK", count: totalFirstDebitOk, color: "bg-green-500" },
            { label: "Récupérés", count: totalRecovered, color: "bg-emerald-500" },
            { label: "Échoués", count: totalFirstDebitFailed, color: "bg-orange-500" },
            { label: "Perdus", count: totalLost, color: "bg-red-500" },
          ]}
          total={totalSigned}
        />
      </div>

      {/* Liste des onboardings récents */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02] flex items-center justify-between">
          <h2 className="text-sm font-medium">Onboardings récents</h2>
          <Link
            href="/dashboard/onboarding/list"
            className="text-xs text-blue-400 hover:text-blue-300"
          >
            Voir tout →
          </Link>
        </div>
        {recentOnboardings.length === 0 ? (
          <p className="p-4 text-sm text-slate-400">
            Aucun onboarding en cours. Les onboardings sont créés automatiquement
            lors de la validation d&apos;une adhésion.
          </p>
        ) : (
          <div className="divide-y divide-white/5">
            {recentOnboardings.map((o) => (
              <div key={o.id} className="px-4 py-3 flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {o.adhesion.donorFirstName} {o.adhesion.donorLastName}
                  </p>
                  <p className="text-xs text-slate-400">
                    {o.adhesion.campaign.name} · {o.adhesion.monthlyAmount} €/mois
                    · par {o.adhesion.recruiter.name}
                  </p>
                </div>
                <div className="text-right flex items-center gap-3">
                  {o.steps[0] && (
                    <span className="text-xs text-slate-400">
                      Prochaine : {formatStepType(o.steps[0].stepType)}
                    </span>
                  )}
                  <OnboardingStatusBadge status={o.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actions en attente */}
      {pendingActions > 0 && (
        <div className="border border-amber-500/20 rounded-xl overflow-hidden bg-amber-500/[0.03]">
          <div className="px-4 py-3 border-b border-amber-500/10">
            <h2 className="text-sm font-medium text-amber-400">
              Actions à traiter maintenant
            </h2>
          </div>
          <div className="p-4 text-sm text-slate-500">
            <p>
              {pendingActions} étape{pendingActions > 1 ? "s" : ""} planifiée
              {pendingActions > 1 ? "s" : ""} dont la date est passée.
            </p>
            <p className="mt-2 text-xs">
              Le cron automatique traite les emails et SMS. Les appels téléphoniques
              nécessitent une action manuelle.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function KpiCard({
  title,
  value,
  subtitle,
  icon,
  highlight,
  alert,
}: {
  title: string
  value: string
  subtitle: string
  icon: string
  highlight?: boolean
  alert?: boolean
}) {
  const valueClass = alert
    ? "text-red-400"
    : highlight
      ? "text-green-400"
      : ""

  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center gap-2">
        <span>{icon}</span>
        <p className="text-xs text-slate-500">{title}</p>
      </div>
      <p className={`text-xl font-bold mt-2 ${valueClass}`}>{value}</p>
      <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
    </div>
  )
}

function FunnelBar({
  stages,
  total,
}: {
  stages: { label: string; count: number; color: string }[]
  total: number
}) {
  if (total === 0) {
    return <p className="text-sm text-slate-400">Pas de données sur cette période</p>
  }

  return (
    <div className="space-y-3">
      {stages.map((stage) => {
        const pct = Math.round((stage.count / total) * 100)
        return (
          <div key={stage.label} className="flex items-center gap-3">
            <span className="text-xs text-slate-500 w-40 shrink-0">{stage.label}</span>
            <div className="flex-1 h-6 bg-slate-50 rounded-full overflow-hidden">
              <div
                className={`h-full ${stage.color} rounded-full transition-all`}
                style={{ width: `${Math.max(pct, 2)}%` }}
              />
            </div>
            <span className="text-xs text-slate-500 w-16 text-right">
              {stage.count} ({pct}%)
            </span>
          </div>
        )
      })}
    </div>
  )
}

function OnboardingStatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; class: string }> = {
    SIGNED: { label: "Signé", class: "text-blue-400 bg-blue-500/10" },
    CONFIRMATION_SENT: { label: "Confirmé", class: "text-blue-300 bg-blue-500/10" },
    WELCOME_CALLED: { label: "Appelé", class: "text-indigo-400 bg-indigo-500/10" },
    KIT_SENT: { label: "Kit envoyé", class: "text-purple-400 bg-purple-500/10" },
    REMINDER_SENT: { label: "Rappelé", class: "text-violet-400 bg-violet-500/10" },
    FIRST_DEBIT_OK: { label: "✓ Prélevé", class: "text-green-400 bg-green-500/10" },
    FIRST_DEBIT_FAILED: { label: "Échec", class: "text-orange-400 bg-orange-500/10" },
    RECOVERED: { label: "Récupéré", class: "text-emerald-400 bg-emerald-500/10" },
    LOST: { label: "Perdu", class: "text-red-400 bg-red-500/10" },
  }

  const { label, class: cls } = config[status] ?? {
    label: status,
    class: "text-slate-500 bg-gray-500/10",
  }

  return (
    <span className={`text-xs px-2 py-0.5 rounded-full ${cls}`}>{label}</span>
  )
}

function formatStepType(stepType: string): string {
  const labels: Record<string, string> = {
    CONFIRMATION_EMAIL: "Email confirmation",
    WELCOME_CALL: "Appel bienvenue",
    WELCOME_KIT: "Kit bienvenue",
    PRE_DEBIT_REMINDER_EMAIL: "Rappel email",
    PRE_DEBIT_REMINDER_SMS: "Rappel SMS",
    FIRST_DEBIT: "Prélèvement",
    POST_DEBIT_THANKS: "Remerciement",
    FAILURE_EMAIL: "Email échec",
    FAILURE_CALL: "Appel récupération",
    RECOVERY_SMS: "SMS récupération",
    IMPACT_REPORT: "Rapport impact",
  }
  return labels[stepType] ?? stepType
}
