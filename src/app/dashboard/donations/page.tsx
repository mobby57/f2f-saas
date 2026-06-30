import { prisma } from "@/lib/prisma"

export default async function DonationsPage() {
  const adhesions = await prisma.adhesion.findMany({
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

      <div className="rounded-xl border border-white/10 overflow-hidden">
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
                <td className="px-4 py-3 font-medium">
                  {a.donorFirstName} {a.donorLastName}
                </td>
                <td className="px-4 py-3">{a.monthlyAmount} €/mois</td>
                <td className="px-4 py-3">
                  <AdhesionBadge status={a.status} />
                </td>
                <td className="px-4 py-3 text-gray-300">
                  {a.recruiter.name}
                </td>
                <td className="px-4 py-3 text-gray-400">
                  {a.campaign.name}
                </td>
                <td className="px-4 py-3">
                  <MilestoneDot value={a.oneMonthOk} />
                </td>
                <td className="px-4 py-3">
                  <MilestoneDot value={a.threeMonthOk} />
                </td>
                <td className="px-4 py-3">
                  <MilestoneDot value={a.sixMonthOk} />
                </td>
                <td className="px-4 py-3">
                  <MilestoneDot value={a.twelveMonthOk} />
                </td>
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
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] || ""}`}
    >
      {status}
    </span>
  )
}

function MilestoneDot({ value }: { value: boolean | null }) {
  if (value === null) return <span className="text-gray-600">—</span>
  if (value === true) return <span className="text-green-400">✓</span>
  return <span className="text-red-400">✗</span>
}
