import { prisma } from "@/lib/prisma"

export default async function BillingPage() {
  const invoices = await prisma.invoice.findMany({
    include: {
      organization: { select: { name: true } },
      _count: { select: { lines: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  // Revenue summary
  const validated = await prisma.adhesion.count({ where: { status: "VALIDATED" } })
  const totalRevenue = validated * 260
  const totalMargin = validated * 30

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Facturation</h1>
        <p className="text-gray-400 mt-1">Suivi financier et factures</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Stat label="CA brut" value={`${totalRevenue.toLocaleString("fr-FR")} €`} />
        <Stat label="Marge agence" value={`${totalMargin.toLocaleString("fr-FR")} €`} />
        <Stat label="Factures émises" value={`${invoices.length}`} />
      </div>

      <div className="rounded-xl border border-white/10 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/5">
            <tr className="text-left text-gray-400">
              <th className="px-4 py-3">N° Facture</th>
              <th className="px-4 py-3">Organisation</th>
              <th className="px-4 py-3">Période</th>
              <th className="px-4 py-3">Adhésions</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3 font-mono">{inv.number}</td>
                <td className="px-4 py-3">{inv.organization.name}</td>
                <td className="px-4 py-3 text-gray-400">
                  {new Date(inv.periodStart).toLocaleDateString("fr-FR")} →{" "}
                  {new Date(inv.periodEnd).toLocaleDateString("fr-FR")}
                </td>
                <td className="px-4 py-3">{inv.adhesionCount}</td>
                <td className="px-4 py-3">
                  {inv.totalGross.toLocaleString("fr-FR")} €
                </td>
                <td className="px-4 py-3">
                  <InvoiceBadge status={inv.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-5 rounded-xl border border-white/10 bg-white/[0.03]">
      <p className="text-sm text-gray-400">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  )
}

function InvoiceBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    DRAFT: "bg-gray-500/20 text-gray-400",
    ISSUED: "bg-blue-500/20 text-blue-400",
    PAID: "bg-green-500/20 text-green-400",
    CANCELLED: "bg-red-500/20 text-red-400",
  }
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] || ""}`}
    >
      {status}
    </span>
  )
}
