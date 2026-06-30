import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function ClientCampaignsPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const campaigns = await prisma.campaign.findMany({
    where: session.role === "CLIENT" ? { client: session.name } : {},
    include: {
      adhesions: {
        select: { status: true, monthlyAmount: true, validatedAt: true },
      },
    },
    orderBy: { startDate: "desc" },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">Mes campagnes</h1>
        <p className="text-sm text-gray-400 mt-0.5">Détail et performance par campagne</p>
      </div>

      {campaigns.length === 0 ? (
        <div className="p-8 text-center border border-white/10 rounded-xl">
          <p className="text-gray-500">Aucune campagne trouvée</p>
        </div>
      ) : (
        <div className="space-y-4">
          {campaigns.map((campaign) => {
            const validated = campaign.adhesions.filter((a) => a.status === "VALIDATED").length
            const cancelled = campaign.adhesions.filter((a) => a.status === "CANCELLED").length
            const total = campaign.adhesions.length
            const attrition = total > 0 ? Math.round((cancelled / total) * 100) : 0
            const monthlyRevenue = campaign.adhesions
              .filter((a) => a.status === "VALIDATED")
              .reduce((sum, a) => sum + a.monthlyAmount, 0)

            return (
              <div key={campaign.id} className="p-5 rounded-xl border border-white/10 bg-white/[0.03]">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-medium">{campaign.name}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Début : {new Date(campaign.startDate).toLocaleDateString("fr-FR")}
                      {campaign.endDate && ` — Fin : ${new Date(campaign.endDate).toLocaleDateString("fr-FR")}`}
                    </p>
                  </div>
                  <CampaignStatusBadge status={campaign.status} />
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MiniMetric label="Validées" value={validated} color="text-green-400" />
                  <MiniMetric label="Annulées" value={cancelled} color="text-red-400" />
                  <MiniMetric label="Attrition" value={`${attrition}%`} color={attrition > 20 ? "text-red-400" : "text-gray-300"} />
                  <MiniMetric label="Revenu/mois" value={`${monthlyRevenue}€`} color="text-blue-400" />
                </div>

                {/* Budget bar */}
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Budget utilisé</span>
                    <span>{validated * 260} / {campaign.budget.toLocaleString("fr-FR")} €</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{ width: `${Math.min((validated * 260 / campaign.budget) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function MiniMetric({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div>
      <p className={`text-lg font-bold ${color}`}>{value}</p>
      <p className="text-xs text-gray-500">{label}</p>
    </div>
  )
}

function CampaignStatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    ACTIVE: { bg: "bg-green-500/10", text: "text-green-400", label: "Active" },
    PAUSED: { bg: "bg-yellow-500/10", text: "text-yellow-400", label: "Pause" },
    COMPLETED: { bg: "bg-gray-500/10", text: "text-gray-400", label: "Terminée" },
    DRAFT: { bg: "bg-blue-500/10", text: "text-blue-400", label: "Brouillon" },
  }
  const { bg, text, label } = config[status] ?? config.DRAFT
  return <span className={`px-2 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>{label}</span>
}
