// TODO: Full type checking once invoice service is connected to API routes
import { prisma } from "../prisma"

// ─── TYPES ──────────────────────────────────────────────────────────────────

interface InvoiceGenerationResult {
  invoiceId: string
  number: string
  adhesionCount: number
  totalGross: number
  totalOrgShare: number
  totalAgency: number
}

interface BillingPeriod {
  start: Date
  end: Date
}

// ─── HELPERS ────────────────────────────────────────────────────────────────

function generateInvoiceNumber(orgId: string, date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const shortId = orgId.slice(-4).toUpperCase()
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `F2F-${shortId}-${year}${month}-${rand}`
}

function getWeekPeriod(date: Date): BillingPeriod {
  const start = new Date(date)
  start.setDate(start.getDate() - start.getDay() + 1) // Monday
  start.setHours(0, 0, 0, 0)

  const end = new Date(start)
  end.setDate(end.getDate() + 6) // Sunday
  end.setHours(23, 59, 59, 999)

  return { start, end }
}

function getMonthPeriod(date: Date): BillingPeriod {
  const start = new Date(date.getFullYear(), date.getMonth(), 1)
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999)
  return { start, end }
}

// ─── CORE SERVICE ───────────────────────────────────────────────────────────

/**
 * Génère une facture pour une organisation sur une période donnée.
 * Calcule automatiquement le split 230/30 (configurable par org).
 */
export async function generateInvoice(
  organizationId: string,
  period: "week" | "month",
  referenceDate: Date = new Date()
): Promise<InvoiceGenerationResult> {
  // 1. Récupérer l'organisation et ses paramètres
  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: organizationId },
  })

  // 2. Déterminer la période
  const billingPeriod =
    period === "week" ? getWeekPeriod(referenceDate) : getMonthPeriod(referenceDate)

  // 3. Compter les adhésions validées sur la période
  const adhesions = await prisma.adhesion.findMany({
    where: {
      campaign: { organizationId },
      status: "VALIDATED",
      validatedAt: {
        gte: billingPeriod.start,
        lte: billingPeriod.end,
      },
      invoiceLineId: null, // Pas encore facturées
    },
  })

  const count = adhesions.length

  if (count === 0) {
    throw new Error("Aucune adhésion à facturer sur cette période")
  }

  // 4. Calcul des montants
  const totalGross = count * org.revenuePerAdhesion
  const totalOrgShare = count * org.orgShare
  const totalAgency = count * org.agencyShare

  // 5. Créer la facture avec ses lignes
  const invoiceNumber = generateInvoiceNumber(organizationId, referenceDate)

  const invoice = await prisma.invoice.create({
    data: {
      organizationId,
      number: invoiceNumber,
      periodStart: billingPeriod.start,
      periodEnd: billingPeriod.end,
      totalGross,
      totalOrgShare,
      totalAgency,
      adhesionCount: count,
      status: "DRAFT",
      lines: {
        create: [
          {
            description: `Adhésions validées (${count} × ${org.revenuePerAdhesion}€)`,
            quantity: count,
            unitPrice: org.revenuePerAdhesion,
            total: totalGross,
            type: "ADHESION_REVENUE",
          },
          {
            description: `Part ONG (${count} × ${org.orgShare}€)`,
            quantity: count,
            unitPrice: org.orgShare,
            total: totalOrgShare,
            type: "ORG_SHARE",
          },
          {
            description: `Marge agence (${count} × ${org.agencyShare}€)`,
            quantity: count,
            unitPrice: org.agencyShare,
            total: totalAgency,
            type: "AGENCY_MARGIN",
          },
        ],
      },
    },
  })

  // 6. Marquer les adhésions comme facturées
  await prisma.adhesion.updateMany({
    where: { id: { in: adhesions.map((a) => a.id) } },
    data: { invoiceLineId: invoice.id },
  })

  return {
    invoiceId: invoice.id,
    number: invoiceNumber,
    adhesionCount: count,
    totalGross,
    totalOrgShare,
    totalAgency,
  }
}

/**
 * Liste les factures d'une organisation
 */
export async function listInvoices(
  organizationId: string,
  options: { status?: "DRAFT" | "ISSUED" | "PAID" | "CANCELLED"; limit?: number } = {}
) {
  return prisma.invoice.findMany({
    where: {
      organizationId,
      ...(options.status && { status: options.status }),
    },
    include: { lines: true },
    orderBy: { createdAt: "desc" },
    take: options.limit ?? 50,
  })
}

/**
 * Marque une facture comme émise
 */
export async function issueInvoice(invoiceId: string) {
  return prisma.invoice.update({
    where: { id: invoiceId },
    data: {
      status: "ISSUED",
      issuedAt: new Date(),
    },
  })
}

/**
 * Marque une facture comme payée
 */
export async function markInvoicePaid(invoiceId: string) {
  return prisma.invoice.update({
    where: { id: invoiceId },
    data: {
      status: "PAID",
      paidAt: new Date(),
    },
  })
}

/**
 * Récupère les stats de facturation pour le dashboard
 */
export async function getBillingStats(organizationId: string) {
  const [totalRevenue, unpaidInvoices, thisMonthAdhesions] = await Promise.all([
    prisma.invoice.aggregate({
      where: { organizationId, status: "PAID" },
      _sum: { totalAgency: true },
    }),
    prisma.invoice.count({
      where: { organizationId, status: "ISSUED" },
    }),
    prisma.adhesion.count({
      where: {
        campaign: { organizationId },
        status: "VALIDATED",
        validatedAt: { gte: getMonthPeriod(new Date()).start },
      },
    }),
  ])

  return {
    totalRevenueAgency: totalRevenue._sum.totalAgency ?? 0,
    unpaidInvoices,
    thisMonthAdhesions,
    thisMonthProjectedRevenue: thisMonthAdhesions * 30, // marge par adhésion
  }
}
