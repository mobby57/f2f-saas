import { prisma } from "@/lib/prisma"
import { getTenantContext, tenantWhereByCampaign } from "@/lib/tenant"
import { redirect } from "next/navigation"

export default async function DonationsPage() {
  const ctx = await getTenantContext()
  if (!ctx) redirect("/login")

  const adhesions = await prisma.adhesion.findMany({
    where: tenantWhereByCampaign(ctx),
    include: {
      recruiter: { select: { name: true } },
      campaign: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Adhésions</h1>
        <p className="text-gray-400 mt-1">Suivi des adhésions terrain</p>
      </div>

      {/* Mobile cards */}
      <div className="block lg:hidden space-y-3">
        {adhesions.map((a) => (
          <div key={a.id} className="p-4 rounded-xl border border-white/10 bg-white/[0.02]">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium">{a.donorFirstName} {a.donorLastName}</p>
                <p className="text-xs text-gray-400">{a.campaign.name}</p>
              </div>
              <AdhesionBadge status={a.status} />
            </div>
            <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
              <span>{a.monthlyAmount} €/mois</span>
              <span>•</span>
              <span>{a.recruiter.name}</span>
            </div>
            <div className="flex gap-2 mt-2">
              <MilestonePill label="1M" value={a.oneMonthOk} />
              <MilestonePill label="3M" value={a.threeMonthOk} />
              <MilestonePill label="6M" value={a.sixMonthOk} />
              <MilestonePill label="12M" value={a.twelveMonthOk} />
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden lg:block rounded-xl border border-white/10 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/5">
            <tr className="text-left text-gray-400">
              <th className="px-4 py-3">Donateur</th>
              <th className="px-4 py-3">Montant</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Recruteur</th>
              <th className="px-4 py-3">Campagne</th>
              <th className="px-4 py-3">1M</th>
              <th className="px-4 py-3">3M</th>
              <th className="px-4 py-3">6M</th>
              <th className="px-4 py-3">12M</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {adhesions.map((a) => (
              <tr key={a.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3 font-medium">{a.donorFirstName} {a.donorLastName}</td>
                <td className="px-4 py-3">{a.monthlyAmount} €/mois</td>
                <td className="px-4 py-3"><AdhesionBadge status={a.status} /></td>
                <td className="px-4 py-3 text-gray-300">{a.recruiter.name}</td>
                <td className="px-4 py-3 text-gray-400">{a.campaign.name}</td>
                <td className="px-4 py-3"><MilestoneDot value={a.oneMonthOk} /></td>
                <td className="px-4 py-3"><MilestoneDot value={a.threeMonthOk} /></td>
                <td className="px-4 py-3"><MilestoneDot value={a.sixMonthOk} /></td>
                <td className="px-4 py-3"><MilestoneDot value={a.twelveMonthOk} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function AdhesionBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    VALIDATED: "bg-green-500/20 text-green-400",
    PENDING: "bg-yellow-500/20 text-yellow-400",
    REJECTED: "bg-red-500/20 text-red-400",
    CANCELLED: "bg-gray-500/20 text-gray-400",
  }
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] || ""}`}>
      {status}
    </span>
  )
}

function MilestoneDot({ value }: { value: boolean | null }) {
  if (value === null) return <span className="text-gray-600">—</span>
  if (value === true) return <span className="text-green-400">✓</span>
  return <span className="text-red-400">✗</span>
}

function MilestonePill({ label, value }: { label: string; value: boolean | null }) {
  const color =
    value === null ? "border-gray-700 text-gray-600" :
    value === true ? "border-green-500/30 text-green-400" :
    "border-red-500/30 text-red-400"
  return (
    <span className={`px-2 py-0.5 rounded border text-xs ${color}`}>
      {label}
    </span>
  )
}
