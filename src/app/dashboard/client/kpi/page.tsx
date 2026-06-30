import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function ClientKpiPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  // Pour un CLIENT, on montre les KPI de ses campagnes
  // Pour ADMIN/MANAGER, accès aussi possible pour preview
  const campaigns = await prisma.campaign.findMany({
    where: session.role === "CLIENT" ? { client: session.name } : {},
    include: {
      adhesions: {
        select: { status: true, monthlyAmount: true, oneMonthOk: true, threeMonthOk: true, sixMonthOk: true },
      },
    },
  })

  // Agrégation globale
  const allAdhesions = campaigns.flatMap((c) => c.adhesions)
  const totalAdhesions = allAdhesions.length
  const validated = allAdhesions.filter((a) => a.status === "VALIDATED").length
  const cancelled = allAdhesions.filter((a) => a.status === "CANCELLED").length
  const attritionRate = totalAdhesions > 0 ? Math.round((cancelled / totalAdhesions) * 100) : 0
  const monthlyRevenue = allAdhesions
    .filter((a) => a.status === "VALIDATED")
    .reduce((sum, a) => sum + a.monthlyAmount, 0)

  // Rétention
  const withOneMonth = allAdhesions.filter((a) => a.oneMonthOk !== null).length
  const retainedOneMonth = allAdhesions.filter((a) => a.oneMonthOk === true).length
  const retentionOneMonth = withOneMonth > 0 ? Math.round((retainedOneMonth / withOneMonth) * 100) : 0

  const withThreeMonth = allAdhesions.filter((a) => a.threeMonthOk !== null).length
  const retainedThreeMonth = allAdhesions.filter((a) => a.threeMonthOk === true).length
  const retentionThreeMonth = withThreeMonth > 0 ? Math.round((retainedThreeMonth / withThreeMonth) * 100) : 0

  const withSixMonth = allAdhesions.filter((a) => a.sixMonthOk !== null).length
  const retainedSixMonth = allAdhesions.filter((a) => a.sixMonthOk === true).length
  const retentionSixMonth = withSixMonth > 0 ? Math.round((retainedSixMonth / withSixMonth) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold">Tableau de bord</h1>
        <p className="text-sm text-gray-400 mt-0.5">Vue d&apos;ensemble de vos campagnes</p>
      </div>

      {/* KPI principaux */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Adhésions actives" value={validated} subtitle={`${totalAdhesions} total`} />
        <KpiCard title="Revenu mensuel" value={`${monthlyRevenue.toLocaleString("fr-FR")} €`} subtitle="prélèvements actifs" />
        <KpiCard title="Attrition" value={`${attritionRate}%`} subtitle={`${cancelled} annulées`} alert={attritionRate > 15} />
        <KpiCard title="Campagnes" value={campaigns.length} subtitle={`${campaigns.filter((c) => c.status === "ACTIVE").length} actives`} />
      </div>

      {/* Courbe de rétention */}
      <div className="p-5 rounded-xl border border-white/10 bg-white/[0.03]">
        <h2 className="text-sm font-medium mb-4">Rétention des donateurs</h2>
        <div className="space-y-3">
          <RetentionBar label="J+30" percentage={retentionOneMonth} count={retainedOneMonth} total={withOneMonth} />
          <RetentionBar label="J+90" percentage={retentionThreeMonth} count={retainedThreeMonth} total={withThreeMonth} />
          <RetentionBar label="J+180" percentage={retentionSixMonth} count={retainedSixMonth} total={withSixMonth} />
        </div>
      </div>

      {/* Campagnes actives */}
      <div className="border border-white/10 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10 bg-white/[0.02]">
          <h2 className="text-sm font-medium">Vos campagnes</h2>
        </div>
        <div className="divide-y divide-white/5">
          {campaigns.map((campaign) => {
            const campValidated = campaign.adhesions.filter((a) => a.status === "VALIDATED").length
            const campCancelled = campaign.adhesions.filter((a) => a.status === "CANCELLED").length
            return (
              <div key={campaign.id} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{campaign.name}</p>
                  <p className="text-xs text-gray-500">
                    {campValidated} validées · {campCancelled} annulées
                  </p>
                </div>
                <div className="text-right">
                  <StatusPill status={campaign.status} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Transparence */}
      <div className="p-4 rounded-xl border border-blue-500/20 bg-blue-500/5">
        <p className="text-sm text-blue-300">
          🔒 Toutes les données sont conformes RGPD. Exportez un audit complet depuis la page Audit.
        </p>
      </div>
    </div>
  )
}

function KpiCard({ title, value, subtitle, alert }: { title: string; value: string | number; subtitle: string; alert?: boolean }) {
  return (
    <div className="p-5 rounded-xl border border-white/10 bg-white/[0.03]">
      <p className="text-sm text-gray-400">{title}</p>
      <p className={`text-2xl font-bold mt-1 ${alert ? "text-red-400" : ""}`}>{value}</p>
      <p className="text-xs text-gray-500 mt-2">{subtitle}</p>
    </div>
  )
}

function RetentionBar({ label, percentage, count, total }: { label: string; percentage: number; count: number; total: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="text-gray-400">{label}</span>
        <span className="font-medium">{percentage}% <span className="text-gray-500 text-xs">({count}/{total})</span></span>
      </div>
      <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
        <div
          className={`h-full rounded-full ${percentage >= 80 ? "bg-green-500" : percentage >= 60 ? "bg-yellow-500" : "bg-red-500"}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

function StatusPill({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    ACTIVE: { bg: "bg-green-500/10", text: "text-green-400", label: "Active" },
    PAUSED: { bg: "bg-yellow-500/10", text: "text-yellow-400", label: "Pause" },
    COMPLETED: { bg: "bg-gray-500/10", text: "text-gray-400", label: "Terminée" },
    DRAFT: { bg: "bg-blue-500/10", text: "text-blue-400", label: "Brouillon" },
  }
  const { bg, text, label } = config[status] ?? config.DRAFT
  return <span className={`px-2 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>{label}</span>
}
