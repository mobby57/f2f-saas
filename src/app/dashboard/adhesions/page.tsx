import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import Link from "next/link"
import { redirect } from "next/navigation"

export default async function AdhesionsPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const adhesions = await prisma.adhesion.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      campaign: { select: { name: true } },
      recruiter: { select: { name: true } },
    },
  })

  const stats = {
    total: adhesions.length,
    validated: adhesions.filter((a) => a.status === "VALIDATED").length,
    pending: adhesions.filter((a) => a.status === "PENDING").length,
    cancelled: adhesions.filter((a) => a.status === "CANCELLED").length,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Adhésions</h1>
          <p className="text-sm text-slate-500 mt-1">
            Suivi des adhésions terrain et validation
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href="/api/export/adhesions"
            download
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            📥 Exporter CSV
          </a>
          <Link
            href="/dashboard/adhesions/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            + Nouvelle adhésion
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total" value={stats.total} />
        <StatCard label="Validées" value={stats.validated} color="text-green-400" />
        <StatCard label="En attente" value={stats.pending} color="text-yellow-400" />
        <StatCard label="Annulées" value={stats.cancelled} color="text-red-400" />
      </div>

      {/* Table */}
      {adhesions.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-200 rounded-xl">
          <p className="text-slate-500">Aucune adhésion pour le moment</p>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-white border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Donateur</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Campagne</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Collecteur</th>
                <th className="text-right px-4 py-3 font-medium text-slate-500">Montant</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Statut</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {adhesions.map((adhesion) => (
                <tr key={adhesion.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/adhesions/${adhesion.id}`} className="hover:underline">
                      <p className="font-medium">
                        {adhesion.donorFirstName} {adhesion.donorLastName}
                      </p>
                      <p className="text-xs text-slate-400">{adhesion.donorEmail}</p>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{adhesion.campaign.name}</td>
                  <td className="px-4 py-3 text-slate-600">{adhesion.recruiter.name}</td>
                  <td className="px-4 py-3 text-right text-slate-600">
                    {adhesion.monthlyAmount} €/mois
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={adhesion.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs">
                    {new Date(adhesion.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string
  value: number
  color?: string
}) {
  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-xl font-bold mt-1 ${color || ""}`}>{value}</p>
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
  const labels: Record<string, string> = {
    VALIDATED: "Validée",
    PENDING: "En attente",
    REJECTED: "Rejetée",
    CANCELLED: "Annulée",
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs border ${styles[status] || styles.PENDING}`}>
      {labels[status] || status}
    </span>
  )
}
