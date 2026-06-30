import { prisma } from "@/lib/prisma"

export default async function CampaignsPage() {
  const campaigns = await prisma.campaign.findMany({
    include: {
      organization: { select: { name: true } },
      _count: { select: { adhesions: true, missions: true } },
    },
    orderBy: { startDate: "desc" },
  })

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Campagnes</h1>
          <p className="text-gray-400 mt-1">{campaigns.length} campagnes</p>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/5">
            <tr className="text-left text-gray-400">
              <th className="px-4 py-3">Nom</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Budget</th>
              <th className="px-4 py-3">Adhésions</th>
              <th className="px-4 py-3">Missions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {campaigns.map((c) => (
              <tr key={c.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-gray-300">
                  {c.organization?.name || c.client}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={c.status} />
                </td>
                <td className="px-4 py-3">
                  {c.budget.toLocaleString("fr-FR")} €
                </td>
                <td className="px-4 py-3">{c._count.adhesions}</td>
                <td className="px-4 py-3">{c._count.missions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    ACTIVE: "bg-green-500/20 text-green-400",
    DRAFT: "bg-gray-500/20 text-gray-400",
    PAUSED: "bg-yellow-500/20 text-yellow-400",
    COMPLETED: "bg-blue-500/20 text-blue-400",
  }
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] || ""}`}
    >
      {status}
    </span>
  )
}
