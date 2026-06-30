import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getSession()
  if (!session) redirect("/login")

  const { id } = await params

  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: {
      adhesions: {
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { recruiter: { select: { name: true } } },
      },
      missions: {
        orderBy: { date: "desc" },
        take: 5,
        include: { team: { select: { name: true } } },
      },
      _count: { select: { adhesions: true, missions: true } },
    },
  })

  if (!campaign) notFound()

  const validatedCount = campaign.adhesions.filter(
    (a) => a.status === "VALIDATED"
  ).length
  const revenue = validatedCount * 260
  const margin = validatedCount * 30

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/dashboard/campaigns" className="hover:text-slate-900 transition-colors">
          Campagnes
        </Link>
        <span>/</span>
        <span className="text-slate-800">{campaign.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{campaign.name}</h1>
          <p className="text-sm text-slate-500 mt-1">
            Client : {campaign.client} · Budget : {campaign.budget.toLocaleString("fr-FR")} €
          </p>
        </div>
        <StatusBadge status={campaign.status} />
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <KpiCard label="Adhésions" value={campaign._count.adhesions} />
        <KpiCard label="Validées" value={validatedCount} />
        <KpiCard label="CA généré" value={`${revenue.toLocaleString("fr-FR")} €`} />
        <KpiCard label="Marge" value={`${margin.toLocaleString("fr-FR")} €`} />
      </div>

      {/* Content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent adhesions */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02] flex items-center justify-between">
            <h2 className="text-sm font-medium">Dernières adhésions</h2>
            <span className="text-xs text-slate-400">{campaign._count.adhesions} total</span>
          </div>
          {campaign.adhesions.length === 0 ? (
            <p className="p-4 text-sm text-slate-400">Aucune adhésion</p>
          ) : (
            <div className="divide-y divide-white/5">
              {campaign.adhesions.map((adhesion) => (
                <div key={adhesion.id} className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">
                      {adhesion.donorFirstName} {adhesion.donorLastName}
                    </p>
                    <p className="text-xs text-slate-400">
                      par {adhesion.recruiter.name} · {adhesion.monthlyAmount} €/mois
                    </p>
                  </div>
                  <AdhesionStatusBadge status={adhesion.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent missions */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02] flex items-center justify-between">
            <h2 className="text-sm font-medium">Dernières missions</h2>
            <span className="text-xs text-slate-400">{campaign._count.missions} total</span>
          </div>
          {campaign.missions.length === 0 ? (
            <p className="p-4 text-sm text-slate-400">Aucune mission planifiée</p>
          ) : (
            <div className="divide-y divide-white/5">
              {campaign.missions.map((mission) => (
                <div key={mission.id} className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{mission.location}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(mission.date).toLocaleDateString("fr-FR")} · {mission.team.name}
                    </p>
                  </div>
                  <MissionStatusBadge status={mission.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Dates */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white/[0.02] text-sm text-slate-500">
        <p>
          Début : {new Date(campaign.startDate).toLocaleDateString("fr-FR")}
          {campaign.endDate && ` · Fin : ${new Date(campaign.endDate).toLocaleDateString("fr-FR")}`}
        </p>
        <p className="mt-1">
          Créée le {new Date(campaign.createdAt).toLocaleDateString("fr-FR")}
        </p>
      </div>
    </div>
  )
}

function KpiCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-lg font-bold mt-1">{String(value)}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ACTIVE: "bg-green-500/10 text-green-400 border-green-500/20",
    DRAFT: "bg-gray-500/10 text-slate-500 border-gray-500/20",
    PAUSED: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    COMPLETED: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs border ${styles[status] || styles.DRAFT}`}>
      {status}
    </span>
  )
}

function AdhesionStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    VALIDATED: "text-green-400",
    PENDING: "text-yellow-400",
    REJECTED: "text-red-400",
    CANCELLED: "text-slate-500",
  }
  return <span className={`text-xs font-medium ${styles[status] || "text-slate-500"}`}>{status}</span>
}

function MissionStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    COMPLETED: "text-green-400",
    IN_PROGRESS: "text-blue-400",
    PLANNED: "text-slate-500",
    CANCELLED: "text-red-400",
  }
  return <span className={`text-xs font-medium ${styles[status] || "text-slate-500"}`}>{status}</span>
}
