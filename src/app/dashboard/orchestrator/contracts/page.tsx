import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function ContractsPage() {
  const ctx = await getTenantContext()
  if (!ctx || ctx.user.role !== "ADMIN") redirect("/dashboard")

  const contracts = await prisma.contract.findMany({
    include: {
      assignments: {
        include: { organization: { select: { name: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Contrats ONG</h1>
          <p className="text-slate-500 text-sm mt-1">Gestion des contrats avec les associations</p>
        </div>
        <Link
          href="/dashboard/orchestrator/contracts/new"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
        >
          + Nouveau contrat
        </Link>
      </div>

      {/* Stats rapides */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Total" value={contracts.length} />
        <StatCard label="Actifs" value={contracts.filter((c) => ["SIGNED", "IN_PROGRESS"].includes(c.status)).length} />
        <StatCard label="Brouillons" value={contracts.filter((c) => c.status === "DRAFT").length} />
        <StatCard label="Terminés" value={contracts.filter((c) => ["COMPLETED", "TERMINATED"].includes(c.status)).length} />
      </div>

      {/* Tableau contrats */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Référence</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">ONG</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Statut</th>
              <th className="text-right px-4 py-3 font-medium text-slate-600">Volume</th>
              <th className="text-right px-4 py-3 font-medium text-slate-600">Réalisé</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Partenaires</th>
              <th className="text-right px-4 py-3 font-medium text-slate-600">Marge</th>
            </tr>
          </thead>
          <tbody>
            {contracts.map((c) => {
              const realized = c.assignments.reduce((s, a) => s + a.volumeRealized, 0)
              const margin = realized * c.msMargin
              return (
                <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/orchestrator/contracts/${c.id}`} className="text-blue-600 hover:underline font-medium">
                      {c.reference}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{c.clientName}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="px-4 py-3 text-right text-slate-700">{c.volumeTarget}</td>
                  <td className="px-4 py-3 text-right">
                    <span className="font-medium text-slate-800">{realized}</span>
                    <span className="text-slate-400 ml-1">
                      ({c.volumeTarget > 0 ? Math.round((realized / c.volumeTarget) * 100) : 0}%)
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {c.assignments.map((a) => a.organization.name).join(", ") || "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-slate-800">
                    {margin.toLocaleString("fr-FR")} €
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {contracts.length === 0 && (
          <p className="text-center text-slate-400 py-8">Aucun contrat créé</p>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <p className="text-xs text-slate-500 uppercase">{label}</p>
      <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    DRAFT: "bg-slate-100 text-slate-600",
    PROPOSED: "bg-blue-100 text-blue-700",
    SIGNED: "bg-emerald-100 text-emerald-700",
    IN_PROGRESS: "bg-indigo-100 text-indigo-700",
    COMPLETED: "bg-green-100 text-green-700",
    TERMINATED: "bg-red-100 text-red-700",
    RENEWED: "bg-purple-100 text-purple-700",
  }
  const labels: Record<string, string> = {
    DRAFT: "Brouillon",
    PROPOSED: "Proposé",
    SIGNED: "Signé",
    IN_PROGRESS: "En cours",
    COMPLETED: "Terminé",
    TERMINATED: "Résilié",
    RENEWED: "Renouvelé",
  }
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] || "bg-slate-100 text-slate-600"}`}>
      {labels[status] || status}
    </span>
  )
}
