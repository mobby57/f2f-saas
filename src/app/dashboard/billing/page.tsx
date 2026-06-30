import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { generateInvoice, issueInvoice } from "@/lib/billing.service"

export default async function BillingPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const [invoices, organizations] = await Promise.all([
    prisma.invoice.findMany({
      include: {
        organization: { select: { name: true } },
        _count: { select: { lines: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.organization.findMany({ orderBy: { name: "asc" } }),
  ])

  // Revenue summary
  const validated = await prisma.adhesion.count({ where: { status: "VALIDATED" } })
  const totalRevenue = validated * 260
  const totalMargin = validated * 30
  const invoicedRevenue = invoices
    .filter((i) => i.status !== "CANCELLED")
    .reduce((sum, i) => sum + i.totalGross, 0)
  const uninvoiced = totalRevenue - invoicedRevenue

  // Server action: generate invoice
  async function handleGenerateInvoice(formData: FormData) {
    "use server"

    const organizationId = formData.get("organizationId") as string
    const periodStartStr = formData.get("periodStart") as string
    const periodEndStr = formData.get("periodEnd") as string

    if (!organizationId || !periodStartStr || !periodEndStr) return

    await generateInvoice({
      organizationId,
      periodStart: new Date(periodStartStr),
      periodEnd: new Date(periodEndStr),
    })

    redirect("/dashboard/billing")
  }

  // Server action: issue invoice
  async function handleIssueInvoice(formData: FormData) {
    "use server"

    const invoiceId = formData.get("invoiceId") as string
    if (!invoiceId) return

    await issueInvoice(invoiceId)
    redirect("/dashboard/billing")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Facturation</h1>
          <p className="text-sm text-slate-500 mt-1">
            Suivi financier, revenus et génération de factures
          </p>
        </div>
      </div>

      {/* Revenue KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <KpiCard label="CA Total" value={`${totalRevenue.toLocaleString("fr-FR")} €`} />
        <KpiCard label="Marge Agence" value={`${totalMargin.toLocaleString("fr-FR")} €`} />
        <KpiCard label="Facturé" value={`${invoicedRevenue.toLocaleString("fr-FR")} €`} color="text-green-400" />
        <KpiCard label="Non facturé" value={`${uninvoiced.toLocaleString("fr-FR")} €`} color={uninvoiced > 0 ? "text-yellow-400" : ""} />
      </div>

      {/* Generate invoice form */}
      {(session.role === "ADMIN" || session.role === "MANAGER") && (
        <div className="p-6 rounded-xl border border-slate-200 bg-white/[0.02]">
          <h2 className="text-sm font-medium text-slate-600 mb-4">Générer une facture</h2>
          <form action={handleGenerateInvoice} className="flex flex-wrap items-end gap-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-500">Organisation</label>
              <select
                name="organizationId"
                required
                className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="">Sélectionner...</option>
                {organizations.map((org) => (
                  <option key={org.id} value={org.id}>{org.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-500">Début période</label>
              <input
                name="periodStart"
                type="date"
                required
                className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-500">Fin période</label>
              <input
                name="periodEnd"
                type="date"
                required
                className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              Générer
            </button>
          </form>
        </div>
      )}

      {/* Invoices table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02]">
          <h2 className="text-sm font-medium">Factures ({invoices.length})</h2>
        </div>
        {invoices.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-slate-500">Aucune facture générée</p>
            <p className="text-sm text-slate-400 mt-1">
              Utilisez le formulaire ci-dessus pour générer votre première facture
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-white/[0.02] border-b border-white/5">
              <tr>
                <th className="text-left px-4 py-2 font-medium text-slate-500">N° Facture</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Organisation</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Période</th>
                <th className="text-right px-4 py-2 font-medium text-slate-500">Adhésions</th>
                <th className="text-right px-4 py-2 font-medium text-slate-500">Total</th>
                <th className="text-right px-4 py-2 font-medium text-slate-500">Marge</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Statut</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3 font-mono text-xs">{inv.number}</td>
                  <td className="px-4 py-3">{inv.organization.name}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">
                    {new Date(inv.periodStart).toLocaleDateString("fr-FR")} →{" "}
                    {new Date(inv.periodEnd).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-4 py-3 text-right">{inv.adhesionCount}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    {inv.totalGross.toLocaleString("fr-FR")} €
                  </td>
                  <td className="px-4 py-3 text-right text-green-400">
                    {inv.totalAgency.toLocaleString("fr-FR")} €
                  </td>
                  <td className="px-4 py-3">
                    <InvoiceBadge status={inv.status} />
                  </td>
                  <td className="px-4 py-3">
                    {inv.status === "DRAFT" && (
                      <form action={handleIssueInvoice} className="inline">
                        <input type="hidden" name="invoiceId" value={inv.id} />
                        <button
                          type="submit"
                          className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                        >
                          Émettre →
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

function KpiCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-xl font-bold mt-1 ${color || ""}`}>{value}</p>
    </div>
  )
}

function InvoiceBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    DRAFT: "bg-gray-500/10 text-slate-500 border-gray-500/20",
    ISSUED: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    PAID: "bg-green-500/10 text-green-400 border-green-500/20",
    CANCELLED: "bg-red-500/10 text-red-400 border-red-500/20",
  }
  const labels: Record<string, string> = {
    DRAFT: "Brouillon",
    ISSUED: "Émise",
    PAID: "Payée",
    CANCELLED: "Annulée",
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs border ${styles[status] || styles.DRAFT}`}>
      {labels[status] || status}
    </span>
  )
}
