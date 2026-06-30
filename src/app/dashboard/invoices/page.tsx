import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function InvoicesPage() {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") redirect("/dashboard")

  const invoices = await prisma.invoice.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      organization: { select: { name: true } },
      lines: true,
    },
  })

  // Stats globales
  const [totalPaid, totalIssued, totalDraft] = await Promise.all([
    prisma.invoice.aggregate({ where: { status: "PAID" }, _sum: { totalAgency: true }, _count: true }),
    prisma.invoice.aggregate({ where: { status: "ISSUED" }, _sum: { totalAgency: true }, _count: true }),
    prisma.invoice.aggregate({ where: { status: "DRAFT" }, _sum: { totalAgency: true }, _count: true }),
  ])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Facturation</h1>
          <p className="text-sm text-slate-500 mt-0.5">Gestion des factures et revenus</p>
        </div>
        <GenerateInvoiceButton />
      </div>

      {/* KPI Finance */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <FinanceCard
          label="Encaissé"
          value={totalPaid._sum.totalAgency ?? 0}
          count={totalPaid._count}
          color="text-green-400"
        />
        <FinanceCard
          label="En attente de paiement"
          value={totalIssued._sum.totalAgency ?? 0}
          count={totalIssued._count}
          color="text-yellow-400"
        />
        <FinanceCard
          label="Brouillons"
          value={totalDraft._sum.totalAgency ?? 0}
          count={totalDraft._count}
          color="text-slate-500"
        />
      </div>

      {/* Liste factures */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02]">
          <h2 className="text-sm font-medium">Factures récentes</h2>
        </div>
        {invoices.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-slate-400 text-sm">Aucune facture générée</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="px-4 py-2 text-left text-slate-400 font-medium">N°</th>
                  <th className="px-4 py-2 text-left text-slate-400 font-medium">Organisation</th>
                  <th className="px-4 py-2 text-center text-slate-400 font-medium">Période</th>
                  <th className="px-4 py-2 text-center text-slate-400 font-medium">Adhésions</th>
                  <th className="px-4 py-2 text-right text-slate-400 font-medium">Total brut</th>
                  <th className="px-4 py-2 text-right text-slate-400 font-medium">Marge</th>
                  <th className="px-4 py-2 text-center text-slate-400 font-medium">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono text-xs">{inv.number}</td>
                    <td className="px-4 py-3">{inv.organization.name}</td>
                    <td className="px-4 py-3 text-center text-xs text-slate-500">
                      {new Date(inv.periodStart).toLocaleDateString("fr-FR")} — {new Date(inv.periodEnd).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-4 py-3 text-center">{inv.adhesionCount}</td>
                    <td className="px-4 py-3 text-right font-medium">{inv.totalGross.toLocaleString("fr-FR")} €</td>
                    <td className="px-4 py-3 text-right text-green-400 font-medium">{inv.totalAgency.toLocaleString("fr-FR")} €</td>
                    <td className="px-4 py-3 text-center">
                      <InvoiceStatusBadge status={inv.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function FinanceCard({
  label,
  value,
  count,
  color,
}: {
  label: string
  value: number
  count: number
  color: string
}) {
  return (
    <div className="p-5 rounded-xl border border-slate-200 bg-white">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${color}`}>{value.toLocaleString("fr-FR")} €</p>
      <p className="text-xs text-slate-400 mt-1">{count} facture{count > 1 ? "s" : ""}</p>
    </div>
  )
}

function InvoiceStatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    DRAFT: { bg: "bg-gray-500/10", text: "text-slate-500", label: "Brouillon" },
    ISSUED: { bg: "bg-yellow-500/10", text: "text-yellow-400", label: "Émise" },
    PAID: { bg: "bg-green-500/10", text: "text-green-400", label: "Payée" },
    CANCELLED: { bg: "bg-red-500/10", text: "text-red-400", label: "Annulée" },
  }
  const { bg, text, label } = config[status] ?? config.DRAFT
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  )
}

function GenerateInvoiceButton() {
  return (
    <form action="/api/invoices" method="POST">
      <button
        type="button"
        className="px-4 py-2.5 rounded-lg bg-blue-500 text-slate-800 text-sm font-medium hover:bg-blue-600 transition-colors"
      >
        Générer facture
      </button>
    </form>
  )
}
