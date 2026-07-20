import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import Link from "next/link"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"

export default async function AdhesionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const session = await getSession()
  if (!session) redirect("/login")

  const { status: filterStatus } = await searchParams

  const where: Record<string, unknown> = {}
  if (filterStatus) where.status = filterStatus

  const adhesions = await prisma.adhesion.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      campaign: { select: { name: true } },
      recruiter: { select: { name: true } },
    },
  })

  const allCounts = await prisma.adhesion.groupBy({ by: ["status"], _count: true })
  const counts = Object.fromEntries(allCounts.map((c) => [c.status, c._count]))
  const total = Object.values(counts).reduce((s, v) => s + v, 0)

  const canAct = session.role === "MANAGER" || session.role === "ADMIN"

  async function validateAdhesion(id: string) {
    "use server"
    await prisma.adhesion.update({ where: { id }, data: { status: "VALIDATED", validatedAt: new Date() } })
    try {
      const { emitAdhesionValidated } = await import("@/lib/automation.service")
      await emitAdhesionValidated(id)
    } catch {}
    revalidatePath("/dashboard/adhesions")
  }

  async function rejectAdhesion(id: string) {
    "use server"
    await prisma.adhesion.update({ where: { id }, data: { status: "REJECTED" } })
    revalidatePath("/dashboard/adhesions")
  }

  const pendingCount = counts["PENDING"] || 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Adhésions</h1>
          <p className="text-sm text-slate-500 mt-1">
            {pendingCount > 0 ? (
              <span className="text-amber-600 font-medium">{pendingCount} en attente de validation</span>
            ) : (
              `${total} adhésions au total`
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href="/api/export/adhesions?preview=1"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            👁️ Aperçu CSV
          </a>
          <a href="/api/export/adhesions" download className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            📥 CSV
          </a>
          <Link href="/dashboard/adhesions/new" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors">
            + Nouvelle adhésion
          </Link>
        </div>
      </div>

      {/* Filtres statut */}
      <div className="flex gap-2 flex-wrap">
        {([["", "Toutes", total], ["PENDING", "En attente", counts["PENDING"] || 0], ["VALIDATED", "Validées", counts["VALIDATED"] || 0], ["REJECTED", "Rejetées", counts["REJECTED"] || 0], ["CANCELLED", "Annulées", counts["CANCELLED"] || 0]] as [string, string, number][]).map(([val, label, count]) => (
          <Link
            key={val}
            href={val ? `/dashboard/adhesions?status=${val}` : "/dashboard/adhesions"}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              (filterStatus || "") === val
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
            }`}
          >
            {label} <span className="opacity-70">({count})</span>
          </Link>
        ))}
      </div>

      {adhesions.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-200 rounded-xl">
          <p className="text-slate-500">Aucune adhésion{filterStatus ? " dans ce statut" : ""}</p>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Donateur</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Campagne</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Collecteur</th>
                <th className="text-right px-4 py-3 font-medium text-slate-500">Montant</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Statut</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Date</th>
                {canAct && <th className="px-4 py-3" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {adhesions.map((adhesion) => (
                <tr key={adhesion.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/adhesions/${adhesion.id}`} className="hover:text-blue-600">
                      <p className="font-medium text-slate-800">{adhesion.donorFirstName} {adhesion.donorLastName}</p>
                      <p className="text-xs text-slate-400">{adhesion.donorEmail}</p>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{adhesion.campaign.name}</td>
                  <td className="px-4 py-3 text-slate-600">{adhesion.recruiter.name}</td>
                  <td className="px-4 py-3 text-right font-medium text-slate-700">{adhesion.monthlyAmount} €/mois</td>
                  <td className="px-4 py-3"><StatusBadge status={adhesion.status} /></td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{new Date(adhesion.createdAt).toLocaleDateString("fr-FR")}</td>
                  {canAct && (
                    <td className="px-4 py-3">
                      {adhesion.status === "PENDING" && (
                        <div className="flex gap-1.5 justify-end">
                          <form action={validateAdhesion.bind(null, adhesion.id)}>
                            <button type="submit" className="px-3 py-1 rounded-md bg-green-600 text-white text-xs font-medium hover:bg-green-700 transition-colors">
                              ✓ Valider
                            </button>
                          </form>
                          <form action={rejectAdhesion.bind(null, adhesion.id)}>
                            <button type="submit" className="px-3 py-1 rounded-md bg-red-100 text-red-700 text-xs font-medium hover:bg-red-200 transition-colors">
                              ✗ Rejeter
                            </button>
                          </form>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    VALIDATED: "bg-green-50 text-green-700 border-green-200",
    PENDING: "bg-amber-50 text-amber-700 border-amber-200",
    REJECTED: "bg-red-50 text-red-700 border-red-200",
    CANCELLED: "bg-slate-100 text-slate-500 border-slate-200",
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
