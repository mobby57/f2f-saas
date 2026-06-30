import { prisma } from "@/lib/prisma"
import { getTenantContext, tenantWhere } from "@/lib/tenant"
import { redirect } from "next/navigation"

export default async function CampaignsPage() {
  const ctx = await getTenantContext()
  if (!ctx) redirect("/login")

  const campaigns = await prisma.campaign.findMany({
    where: tenantWhere(ctx),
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
          <p className="text-slate-500 mt-1">{campaigns.length} campagne{campaigns.length > 1 ? "s" : ""}</p>
        </div>
      </div>

      {/* Mobile cards */}
      <div className="block lg:hidden space-y-4">
        {campaigns.map((c) => (
          <div key={c.id} className="p-4 rounded-xl border border-slate-200 bg-white/[0.02]">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="text-sm text-slate-500">{c.organization?.name || c.client}</p>
              </div>
              <StatusBadge status={c.status} />
            </div>
            <div className="flex gap-4 mt-3 text-xs text-slate-500">
              <span>{c.budget.toLocaleString("fr-FR")} €</span>
              <span>{c._count.adhesions} adhésions</span>
              <span>{c._count.missions} missions</span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden lg:block rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-slate-500">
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
                <td className="px-4 py-3 text-slate-600">{c.organization?.name || c.client}</td>
                <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                <td className="px-4 py-3">{c.budget.toLocaleString("fr-FR")} €</td>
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
    DRAFT: "bg-gray-500/20 text-slate-500",
    PAUSED: "bg-yellow-500/20 text-yellow-400",
    COMPLETED: "bg-blue-500/20 text-blue-400",
  }
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] || ""}`}>
      {status}
    </span>
  )
}
