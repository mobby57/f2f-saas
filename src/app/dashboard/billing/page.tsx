import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { generateInvoice, issueInvoice } from "@/lib/billing.service"
import { SubmitButton } from "@/components/ui/SubmitButton"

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
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Facturation</h1>
          <p className="text-sm text-slate-500 mt-1">
            Suivi financier, revenus et génération de factures
          </p>
        </div>
      </div>

      {/* Revenue KPIs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        <KpiCard label="CA Total" value={`${totalRevenue.toLocaleString("fr-FR")} €`} />
        <KpiCard label="Marge Agence" value={`${totalMargin.toLocaleString("fr-FR")} €`} />
        <KpiCard
          label="Facturé"
          value={`${invoicedRevenue.toLocaleString("fr-FR")} €`}
          color="text-green-600"
        />
        <KpiCard
          label="Non facturé"
          value={`${uninvoiced.toLocaleString("fr-FR")} €`}
          color={uninvoiced > 0 ? "text-amber-600" : undefined}
        />
      </div>

      {/* Generate invoice form */}
      {(session.role === "ADMIN" || session.role === "MANAGER") && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <h2 className="text-sm font-medium text-slate-600 mb-4">Générer une facture</h2>
          <form
            action={handleGenerateInvoice}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end"
          >
            <div className="space-y-1">
              <label className="text-xs text-slate-500">Organisation</label>
              <select
                name="organizationId"
                required
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="">Sélectionner...</option>
                {organizations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-500">Début période</label>
              <input
                name="periodStart"
                type="date"
                required
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-500">Fin période</label>
              <input
                name="periodEnd"
                type="date"
                required
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
            <SubmitButton pendingText="Génération...">
              Générer
            </SubmitButton>
          </form>
        </div>
      )}

      {/* Invoices table */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="px-4 py-3 border-b border-slate-200 bg-white">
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
          <div className="overflow-x-auto">
            <table className="min-w-[820px] w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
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
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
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
                    <td className="px-4 py-3 text-right text-green-600">
                      {inv.totalAgency.toLocaleString("fr-FR")} €
                    </td>
                    <td className="px-4 py-3">
                      <InvoiceBadge status={inv.status} />
                    </td>
                    <td className="px-4 py-3">
                      {inv.status === "DRAFT" && (
                        <form action={handleIssueInvoice} className="inline">
                          <input type="hidden" name="invoiceId" value={inv.id} />
                          <SubmitButton
                            pendingText="Émission..."
                            className="text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors disabled:opacity-50"
                          >
                            Émettre →
                          </SubmitButton>
                        </form>
                      )}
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

function KpiCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-xl font-bold mt-1 ${color || "text-slate-800"}`}>{value}</p>
    </div>
  )
}

function InvoiceBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    DRAFT: "bg-slate-100 text-slate-600 border-slate-200",
    ISSUED: "bg-blue-50 text-blue-700 border-blue-200",
    PAID: "bg-green-50 text-green-700 border-green-200",
    CANCELLED: "bg-red-50 text-red-600 border-red-200",
  }
  const labels: Record<string, string> = {
    DRAFT: "Brouillon",
    ISSUED: "Émise",
    PAID: "Payée",
    CANCELLED: "Annulée",
  }
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs border ${styles[status] || styles.DRAFT}`}
    >
      {labels[status] || status}
    </span>
  )
}
