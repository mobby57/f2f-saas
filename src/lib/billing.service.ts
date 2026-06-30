import { prisma } from "./prisma"

// ─── INVOICE GENERATION ─────────────────────────────────────────────────────

interface GenerateInvoiceInput {
  organizationId: string
  periodStart: Date
  periodEnd: Date
}

interface GenerateInvoiceResult {
  success: boolean
  invoiceId?: string
  error?: string
  adhesionCount?: number
  totalGross?: number
}

/**
 * Génère une facture pour une organisation sur une période donnée.
 * Calcule automatiquement : nb adhésions validées × pricing config org.
 */
export async function generateInvoice(
  input: GenerateInvoiceInput
): Promise<GenerateInvoiceResult> {
  const org = await prisma.organization.findUnique({
    where: { id: input.organizationId },
  })

  if (!org) {
    return { success: false, error: "Organisation introuvable" }
  }

  // Find validated adhesions in the period that haven't been invoiced yet
  const adhesions = await prisma.adhesion.findMany({
    where: {
      campaign: { organizationId: input.organizationId },
      status: "VALIDATED",
      validatedAt: {
        gte: input.periodStart,
        lte: input.periodEnd,
      },
      invoiceLineId: null,
    },
  })

  if (adhesions.length === 0) {
    return { success: false, error: "Aucune adhésion à facturer sur cette période" }
  }

  const revenuePerAdhesion = org.revenuePerAdhesion // 260€
  const orgShare = org.orgShare // 230€
  const agencyShare = org.agencyShare // 30€

  const totalGross = adhesions.length * revenuePerAdhesion
  const totalOrgShare = adhesions.length * orgShare
  const totalAgency = adhesions.length * agencyShare

  // Generate invoice number: F2F-YYYYMM-NNN
  const now = new Date()
  const yearMonth = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`
  const existingCount = await prisma.invoice.count({
    where: { number: { startsWith: `F2F-${yearMonth}` } },
  })
  const invoiceNumber = `F2F-${yearMonth}-${String(existingCount + 1).padStart(3, "0")}`

  // Create invoice with lines
  const invoice = await prisma.invoice.create({
    data: {
      organizationId: input.organizationId,
      number: invoiceNumber,
      periodStart: input.periodStart,
      periodEnd: input.periodEnd,
      status: "DRAFT",
      totalGross,
      totalOrgShare,
      totalAgency,
      adhesionCount: adhesions.length,
      lines: {
        create: [
          {
            description: `Adhésions validées (${adhesions.length} × ${revenuePerAdhesion}€)`,
            quantity: adhesions.length,
            unitPrice: revenuePerAdhesion,
            total: totalGross,
            type: "ADHESION_REVENUE",
          },
          {
            description: `Part ONG (${adhesions.length} × ${orgShare}€)`,
            quantity: adhesions.length,
            unitPrice: orgShare,
            total: totalOrgShare,
            type: "ORG_SHARE",
          },
          {
            description: `Marge agence (${adhesions.length} × ${agencyShare}€)`,
            quantity: adhesions.length,
            unitPrice: agencyShare,
            total: totalAgency,
            type: "AGENCY_MARGIN",
          },
        ],
      },
    },
  })

  // Mark adhesions as invoiced
  await prisma.adhesion.updateMany({
    where: { id: { in: adhesions.map((a) => a.id) } },
    data: { invoiceLineId: invoice.id },
  })

  return {
    success: true,
    invoiceId: invoice.id,
    adhesionCount: adhesions.length,
    totalGross,
  }
}

/**
 * Passe une facture en statut ISSUED (émise)
 */
export async function issueInvoice(invoiceId: string) {
  return prisma.invoice.update({
    where: { id: invoiceId },
    data: { status: "ISSUED", issuedAt: new Date() },
  })
}

/**
 * Marque une facture comme payée
 */
export async function markInvoicePaid(invoiceId: string) {
  return prisma.invoice.update({
    where: { id: invoiceId },
    data: { status: "PAID", paidAt: new Date() },
  })
}

/**
 * Stats revenus globales
 */
export async function getRevenueStats() {
  const invoices = await prisma.invoice.findMany({
    where: { status: { in: ["ISSUED", "PAID"] } },
  })

  const totalRevenue = invoices.reduce((sum, i) => sum + i.totalGross, 0)
  const totalMargin = invoices.reduce((sum, i) => sum + i.totalAgency, 0)
  const totalPaid = invoices
    .filter((i) => i.status === "PAID")
    .reduce((sum, i) => sum + i.totalGross, 0)
  const totalPending = totalRevenue - totalPaid

  return {
    totalRevenue,
    totalMargin,
    totalPaid,
    totalPending,
    invoiceCount: invoices.length,
    avgInvoice: invoices.length > 0 ? totalRevenue / invoices.length : 0,
  }
}
