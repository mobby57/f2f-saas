import { prisma } from "@/lib/prisma"
import { getTenantContext, tenantWhere } from "@/lib/tenant"
import { redirect } from "next/navigation"
import Link from "next/link"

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

  const canCreate = ctx.user.role === "ADMIN" || ctx.user.role === "MANAGER"
  const active = campaigns.filter((c) => c.status === "ACTIVE").length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Campagnes</h1>
          <p className="text-slate-500 mt-1">
            {active > 0 ? (
              <span className="text-green-600 font-medium">{active} active{active > 1 ? "s" : ""}</span>
            ) : null}
            {active > 0 && campaigns.length > active ? " · " : ""}
            {campaigns.length} au total
          </p>
        </div>
        {canCreate && (
          <Link href="/dashboard/campaigns/new" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors">
            + Nouvelle campagne
          </Link>
        )}
      </div>

      {campaigns.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-slate-200 rounded-xl">
          <p className="text-slate-500 font-medium">Aucune campagne</p>
          {canCreate && (
            <Link href="/dashboard/campaigns/new" className="inline-block mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium">
              Créer la première campagne →
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Mobile */}
          <div className="block lg:hidden space-y-3">
            {campaigns.map((c) => (
              <Link key={c.id} href={`/dashboard/campaigns/${c.id}`} className="block p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-300 transition-colors">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-slate-800">{c.name}</p>
                    <p className="text-sm text-slate-500 mt-0.5">{c.organization?.name || c.client}</p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
                <div className="flex gap-4 mt-3 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">{c._count.adhesions} PA</span>
                  <span>{c._count.missions} missions</span>
                  <span>{c.budget.toLocaleString("fr-FR")} € budget</span>
                </div>
              </Link>
            ))}
          </div>

          {/* Desktop */}
          <div className="hidden lg:block rounded-xl border border-slate-200 overflow-hidden bg-white">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-left text-slate-500">
                  <th className="px-4 py-3 font-medium">Campagne</th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 font-medium text-right">PA</th>
                  <th className="px-4 py-3 font-medium text-right">Missions</th>
                  <th className="px-4 py-3 font-medium text-right">Budget</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/campaigns/${c.id}`} className="font-semibold text-slate-800 hover:text-blue-600">
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{c.organization?.name || c.client}</td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3 text-right font-medium text-slate-700">{c._count.adhesions}</td>
                    <td className="px-4 py-3 text-right text-slate-600">{c._count.missions}</td>
                    <td className="px-4 py-3 text-right text-slate-600">{c.budget.toLocaleString("fr-FR")} €</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/dashboard/campaigns/${c.id}`} className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                        Voir →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    ACTIVE: "bg-green-50 text-green-700 border border-green-200",
    DRAFT: "bg-slate-100 text-slate-600 border border-slate-200",
    PAUSED: "bg-amber-50 text-amber-700 border border-amber-200",
    COMPLETED: "bg-blue-50 text-blue-700 border border-blue-200",
  }
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] || ""}`}>
      {status}
    </span>
  )
}
