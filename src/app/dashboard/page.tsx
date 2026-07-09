import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function DashboardPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  // Redirect par rôle
  if (session.role === "FIELD") redirect("/dashboard/my-day")
  if (session.role === "CLIENT") redirect("/dashboard/client/portal")

  // Stats globales
  const [adhesionCount, validatedCount, cancelledCount, campaignCount, teamCount] = await Promise.all([
    prisma.adhesion.count(),
    prisma.adhesion.count({ where: { status: "VALIDATED" } }),
    prisma.adhesion.count({ where: { status: "CANCELLED" } }),
    prisma.campaign.count(),
    prisma.team.count(),
  ])

  const attritionRate = adhesionCount > 0 ? Math.round((cancelledCount / adhesionCount) * 100) : 0
  const revenue = validatedCount * 260

  // Dernières adhésions
  const recentAdhesions = await prisma.adhesion.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    include: {
      campaign: { select: { name: true, client: true } },
      recruiter: { select: { name: true } },
    },
  })

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#0f172a]">Tableau de bord</h1>
        <p className="text-sm text-[#64748b] mt-1">
          Bonjour {session.name} — vue d&apos;ensemble de votre activité
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Adhésions totales" value={adhesionCount.toString()} />
        <KpiCard label="Validées" value={validatedCount.toString()} color="text-[#16a34a]" />
        <KpiCard label="Attrition" value={`${attritionRate}%`} color={attritionRate > 20 ? "text-[#dc2626]" : "text-[#16a34a]"} />
        <KpiCard label="CA généré" value={`${(revenue / 1000).toFixed(0)}k€`} color="text-[#2563eb]" />
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <StatCard label="Campagnes actives" value={campaignCount.toString()} icon="🎯" />
        <StatCard label="Équipes" value={teamCount.toString()} icon="👥" />
        <StatCard label="Taux de validation" value={`${adhesionCount > 0 ? Math.round((validatedCount / adhesionCount) * 100) : 0}%`} icon="✓" />
      </div>

      {/* Dernières adhésions */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[#e2e8f0] flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#0f172a]">Dernières adhésions</h2>
          <Link href="/dashboard/adhesions" className="text-sm text-[#2563eb] hover:text-[#1d4ed8] font-medium">
            Voir tout →
          </Link>
        </div>
        {recentAdhesions.length === 0 ? (
          <div className="p-8 text-center text-[#94a3b8]">
            Aucune adhésion pour le moment
          </div>
        ) : (
          <div className="divide-y divide-[#f1f5f9]">
            {recentAdhesions.map((a) => (
              <Link key={a.id} href={`/dashboard/adhesions/${a.id}`} className="flex items-center justify-between px-6 py-3.5 hover:bg-[#f8fafc] transition-colors">
                <div>
                  <p className="text-sm font-medium text-[#0f172a]">{a.donorFirstName} {a.donorLastName}</p>
                  <p className="text-xs text-[#64748b] mt-0.5">{a.campaign.client} · {a.recruiter.name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-[#0f172a]">{a.monthlyAmount}€/mois</span>
                  <StatusBadge status={a.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Actions rapides */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ActionCard href="/dashboard/adhesions/new" icon="➕" label="Nouvelle adhésion" desc="Saisir un PA terrain" />
        <ActionCard href="/dashboard/missions/new" icon="📍" label="Nouvelle mission" desc="Planifier une sortie" />
        <ActionCard href="/dashboard/campaigns/new" icon="🎯" label="Nouvelle campagne" desc="Créer une campagne" />
      </div>
    </div>
  )
}

function KpiCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-sm p-5">
      <p className="text-xs font-medium text-[#64748b] uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${color || "text-[#0f172a]"}`}>{value}</p>
    </div>
  )
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-sm p-5 flex items-center gap-4">
      <div className="w-12 h-12 rounded-lg bg-[#eff6ff] flex items-center justify-center text-xl">
        {icon}
      </div>
      <div>
        <p className="text-xs text-[#64748b]">{label}</p>
        <p className="text-xl font-bold text-[#0f172a]">{value}</p>
      </div>
    </div>
  )
}

function ActionCard({ href, icon, label, desc }: { href: string; icon: string; label: string; desc: string }) {
  return (
    <Link href={href} className="bg-white rounded-xl border border-[#e2e8f0] shadow-sm p-5 hover:border-[#2563eb] hover:shadow-md transition-all group">
      <span className="text-2xl">{icon}</span>
      <p className="text-sm font-semibold text-[#0f172a] mt-2 group-hover:text-[#2563eb]">{label}</p>
      <p className="text-xs text-[#64748b] mt-0.5">{desc}</p>
    </Link>
  )
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    VALIDATED: { bg: "bg-[#f0fdf4]", text: "text-[#166534]", label: "Validée" },
    PENDING: { bg: "bg-[#fffbeb]", text: "text-[#92400e]", label: "En attente" },
    REJECTED: { bg: "bg-[#fef2f2]", text: "text-[#991b1b]", label: "Rejetée" },
    CANCELLED: { bg: "bg-[#f8fafc]", text: "text-[#64748b]", label: "Annulée" },
  }
  const { bg, text, label } = config[status] || config.PENDING
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  )
}
