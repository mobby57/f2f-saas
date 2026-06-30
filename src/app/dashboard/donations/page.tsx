import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function DonationsPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const adhesions = await prisma.adhesion.findMany({
    include: {
      recruiter: { select: { name: true } },
      campaign: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Adhésions (legacy)</h1>
        <p className="text-sm text-slate-500 mt-1">Suivi des adhésions terrain — vue historique</p>
      </div>

      {/* Mobile cards */}
      <div className="block lg:hidden space-y-3">
        {adhesions.map((a) => (
          <div key={a.id} className="p-4 rounded-xl border border-slate-200 bg-white/[0.02]">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium">{a.donorFirstName} {a.donorLastName}</p>
                <p className="text-xs text-slate-500">{a.campaign.name}</p>
              </div>
              <StatusBadge status={a.status} />
            </div>
            <div className="flex items-center gap-3 mt-3 text-xs text-slate-500">
              <span>{a.monthlyAmount} €/mois</span>
              <span>•</span>
              <span>{a.recruiter.name}</span>
            </div>
            <div className="flex gap-2 mt-2">
              <Pill label="1M" value={a.oneMonthOk} />
              <Pill label="3M" value={a.threeMonthOk} />
              <Pill label="6M" value={a.sixMonthOk} />
              <Pill label="12M" value={a.twelveMonthOk} />
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden lg:block border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white border-b border-slate-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-slate-500">Donateur</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500">Montant</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500">Statut</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500">Recruteur</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500">Campagne</th>
              <th className="text-center px-4 py-3 font-medium text-slate-500">1M</th>
              <th className="text-center px-4 py-3 font-medium text-slate-500">3M</th>
              <th className="text-center px-4 py-3 font-medium text-slate-500">6M</th>
              <th className="text-center px-4 py-3 font-medium text-slate-500">12M</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {adhesions.map((a) => (
              <tr key={a.id} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-4 py-3 font-medium">{a.donorFirstName} {a.donorLastName}</td>
                <td className="px-4 py-3 text-slate-600">{a.monthlyAmount} €/mois</td>
                <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                <td className="px-4 py-3 text-slate-600">{a.recruiter.name}</td>
                <td className="px-4 py-3 text-slate-500">{a.campaign.name}</td>
                <td className="px-4 py-3 text-center"><Dot value={a.oneMonthOk} /></td>
                <td className="px-4 py-3 text-center"><Dot value={a.threeMonthOk} /></td>
                <td className="px-4 py-3 text-center"><Dot value={a.sixMonthOk} /></td>
                <td className="px-4 py-3 text-center"><Dot value={a.twelveMonthOk} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    VALIDATED: "bg-green-500/10 text-green-400 border-green-500/20",
    PENDING: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    REJECTED: "bg-red-500/10 text-red-400 border-red-500/20",
    CANCELLED: "bg-gray-500/10 text-slate-500 border-gray-500/20",
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs border ${styles[status] || styles.PENDING}`}>
      {status}
    </span>
  )
}

function Dot({ value }: { value: boolean | null }) {
  if (value === true) return <span className="text-green-400">✓</span>
  if (value === false) return <span className="text-red-400">✗</span>
  return <span className="text-slate-400">—</span>
}

function Pill({ label, value }: { label: string; value: boolean | null }) {
  const color =
    value === null ? "border-slate-200 text-slate-400" :
    value === true ? "border-green-500/20 text-green-400" :
    "border-red-500/20 text-red-400"
  return (
    <span className={`px-2 py-0.5 rounded border text-xs ${color}`}>
      {label}
    </span>
  )
}
