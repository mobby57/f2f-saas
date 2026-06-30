import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function DashboardPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  // Fetch real stats
  const [campaignCount, adhesionCount, teamCount, adhesions] = await Promise.all([
    prisma.campaign.count({ where: { status: "ACTIVE" } }),
    prisma.adhesion.count(),
    prisma.team.count(),
    prisma.adhesion.findMany({
      select: { status: true, monthlyAmount: true, cancelledAt: true },
    }),
  ])

  const validated = adhesions.filter((a) => a.status === "VALIDATED")
  const cancelled = adhesions.filter((a) => a.status === "CANCELLED")
  const revenue = validated.length * 260
  const margin = validated.length * 30
  const attritionRate = adhesions.length > 0
    ? Math.round((cancelled.length / adhesions.length) * 100)
    : 0

  // Recent adhesions
  const recentAdhesions = await prisma.adhesion.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    include: {
      recruiter: { select: { name: true } },
      campaign: { select: { name: true } },
    },
  })

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Bonjour, {session.name}
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Vue d&apos;ensemble de votre activité F2F
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="CA Total"
          value={`${revenue.toLocaleString("fr-FR")} €`}
          subtitle={`${validated.length} adhésions validées`}
        />
        <KpiCard
          title="Marge Agence"
          value={`${margin.toLocaleString("fr-FR")} €`}
          subtitle="30 € / adhésion"
        />
        <KpiCard
          title="Attrition"
          value={`${attritionRate}%`}
          subtitle={`${cancelled.length} annulations`}
          alert={attritionRate > 20}
        />
        <KpiCard
          title="Adhésions"
          value={String(adhesionCount)}
          subtitle={`${campaignCount} campagnes · ${teamCount} équipes`}
        />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <QuickAction href="/dashboard/adhesions/new" label="Nouvelle adhésion" icon="📋" />
        <QuickAction href="/dashboard/campaigns/new" label="Nouvelle campagne" icon="🎯" />
        <QuickAction href="/dashboard/teams/new" label="Nouvelle équipe" icon="👥" />
      </div>

      {/* Recent activity */}
      <div className="border border-white/10 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10 bg-white/[0.02] flex items-center justify-between">
          <h2 className="text-sm font-medium">Dernières adhésions</h2>
          <Link href="/dashboard/adhesions" className="text-xs text-blue-400 hover:text-blue-300">
            Voir tout →
          </Link>
        </div>
        {recentAdhesions.length === 0 ? (
          <p className="p-4 text-sm text-gray-500">Aucune adhésion enregistrée</p>
        ) : (
          <div className="divide-y divide-white/5">
            {recentAdhesions.map((a) => (
              <div key={a.id} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">
                    {a.donorFirstName} {a.donorLastName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {a.campaign.name} · par {a.recruiter.name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{a.monthlyAmount} €/mois</p>
                  <StatusBadge status={a.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function KpiCard({
  title,
  value,
  subtitle,
  alert,
}: {
  title: string
  value: string
  subtitle: string
  alert?: boolean
}) {
  return (
    <div className="p-5 rounded-xl border border-white/10 bg-white/[0.03]">
      <p className="text-sm text-gray-400">{title}</p>
      <p className={`text-2xl font-bold mt-1 ${alert ? "text-red-400" : ""}`}>{value}</p>
      <p className="text-xs text-gray-500 mt-2">{subtitle}</p>
    </div>
  )
}

function QuickAction({
  href,
  label,
  icon,
}: {
  href: string
  label: string
  icon: string
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] transition-colors"
    >
      <span className="text-lg">{icon}</span>
      <span className="text-sm font-medium">{label}</span>
    </Link>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    VALIDATED: "text-green-400",
    PENDING: "text-yellow-400",
    REJECTED: "text-red-400",
    CANCELLED: "text-gray-400",
  }
  const labels: Record<string, string> = {
    VALIDATED: "Validée",
    PENDING: "En attente",
    REJECTED: "Rejetée",
    CANCELLED: "Annulée",
  }
  return (
    <span className={`text-xs ${styles[status] || "text-gray-400"}`}>
      {labels[status] || status}
    </span>
  )
}
