import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"
import Link from "next/link"
import { ContestButton } from "./contest-button"

/**
 * Page "Mes factures" pour les MANAGER — voir rétrocessions et factures
 */
export default async function PartnerInvoicesPage() {
  const ctx = await getTenantContext()
  if (!ctx || ctx.user.role !== "MANAGER") redirect("/dashboard")

  const orgId = ctx.user.organizationId
  if (!orgId) redirect("/dashboard")

  const invoices = await prisma.invoice.findMany({
    where: { organizationId: orgId },
    include: { lines: true },
    orderBy: { createdAt: "desc" },
  })

  const totalPaid = invoices.filter((i) => i.status === "PAID").reduce((s, i) => s + i.totalAgency, 0)
  const totalPending = invoices.filter((i) => i.status === "ISSUED").reduce((s, i) => s + i.totalAgency, 0)

  // Ajustements qualité
  const adjustments = await prisma.qualityAdjustment.findMany({
    where: { organizationId: orgId },
    orderBy: { createdAt: "desc" },
    take: 10,
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Mes factures & rétrocessions</h1>
        <p className="text-slate-500 text-sm mt-1">Suivi de vos rétrocessions et bonus/malus qualité</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 border-l-4 border-l-emerald-400">
          <p className="text-xs text-slate-500">Total perçu</p>
          <p className="text-xl font-bold text-slate-800">{totalPaid.toLocaleString("fr-FR")} €</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 border-l-4 border-l-blue-400">
          <p className="text-xs text-slate-500">En attente</p>
          <p className="text-xl font-bold text-slate-800">{totalPending.toLocaleString("fr-FR")} €</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 border-l-4 border-l-amber-400">
          <p className="text-xs text-slate-500">Factures</p>
          <p className="text-xl font-bold text-slate-800">{invoices.length}</p>
        </div>
      </div>

      {/* Ajustements qualité */}
      {adjustments.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h2 className="font-semibold text-slate-700 mb-3">Bonus / Malus qualité</h2>
          <div className="space-y-2">
            {adjustments.map((adj) => (
              <div key={adj.id} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                <div>
                  <p className="text-sm text-slate-700">{formatAdjType(adj.type)} — {adj.period}</p>
                  <p className="text-xs text-slate-400">Survie : {(adj.rateUsed * 100).toFixed(0)}% (seuil : {(adj.thresholdUsed * 100).toFixed(0)}%)</p>
                </div>
                <div className="text-right flex flex-col items-end gap-1">
                  <p className={`text-sm font-bold ${adj.totalAmount >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                    {adj.totalAmount >= 0 ? "+" : ""}{adj.totalAmount} €
                  </p>
                  <div className="flex items-center gap-2">
                    <AdjStatusBadge status={adj.status} />
                    {adj.status === "CALCULATED" && <ContestButton adjustmentId={adj.id} />}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Liste factures */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-slate-600">N° Facture</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Période</th>
              <th className="text-right px-4 py-3 font-medium text-slate-600">Adhésions</th>
              <th className="text-right px-4 py-3 font-medium text-slate-600">Montant</th>
              <th className="text-center px-4 py-3 font-medium text-slate-600">Statut</th>
              <th className="text-center px-4 py-3 font-medium text-slate-600">PDF</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <tr key={inv.id} className="border-b border-slate-100">
                <td className="px-4 py-3 text-slate-700">{inv.number}</td>
                <td className="px-4 py-3 text-slate-500 text-xs">
                  {new Date(inv.periodStart).toLocaleDateString("fr-FR")} → {new Date(inv.periodEnd).toLocaleDateString("fr-FR")}
                </td>
                <td className="px-4 py-3 text-right text-slate-700">{inv.adhesionCount}</td>
                <td className="px-4 py-3 text-right font-medium text-slate-800">{inv.totalAgency.toLocaleString("fr-FR")} €</td>
                <td className="px-4 py-3 text-center"><InvBadge status={inv.status} /></td>
                <td className="px-4 py-3 text-center">
                  <Link href={`/api/invoices/${inv.id}/pdf`} className="text-blue-600 hover:underline text-xs">
                    📄 PDF
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {invoices.length === 0 && <p className="text-center text-slate-400 py-8">Aucune facture</p>}
      </section>
    </div>
  )
}

function InvBadge({ status }: { status: string }) {
  const s: Record<string, string> = { DRAFT: "bg-slate-100 text-slate-600", ISSUED: "bg-blue-100 text-blue-700", PAID: "bg-emerald-100 text-emerald-700", CANCELLED: "bg-red-100 text-red-600" }
  const l: Record<string, string> = { DRAFT: "Brouillon", ISSUED: "Émise", PAID: "Payée", CANCELLED: "Annulée" }
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s[status] || ""}`}>{l[status] || status}</span>
}

function AdjStatusBadge({ status }: { status: string }) {
  const s: Record<string, string> = { CALCULATED: "text-amber-600", APPROVED: "text-emerald-600", APPLIED: "text-green-600", CONTESTED: "text-red-600" }
  const l: Record<string, string> = { CALCULATED: "En attente", APPROVED: "Validé", APPLIED: "Appliqué", CONTESTED: "Contesté" }
  return <span className={`text-[10px] ${s[status] || "text-slate-500"}`}>{l[status] || status}</span>
}

function formatAdjType(type: string) {
  const m: Record<string, string> = { BONUS_M3: "Bonus M3", BONUS_M6: "Bonus M6", BONUS_M12: "Bonus M12", PENALTY_M1: "Malus M1", PENALTY_M3: "Malus M3", PENALTY_M6: "Malus M6" }
  return m[type] || type
}
