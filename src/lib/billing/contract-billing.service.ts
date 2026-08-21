import { prisma } from "../prisma"

/**
 * Service de facturation lié aux contrats orchestrateur.
 * 
 * Génère deux types de factures :
 * - CLIENT : Facture vers l'ONG (260€/adhésion)
 * - AGENCY : Rétrocession vers la PME partenaire (230€/adhésion)
 * 
 * La marge MS Conseil (30€) = différence entre les deux.
 */

interface ContractBillingResult {
  clientInvoice: { id: string; number: string; total: number } | null
  agencyInvoices: { id: string; number: string; total: number; orgName: string }[]
  summary: {
    totalAdhesions: number
    totalClientBilled: number
    totalRetroceded: number
    totalMargin: number
  }
}

/**
 * Générer la facturation mensuelle d'un contrat :
 * - 1 facture CLIENT (MS Conseil → ONG)
 * - N factures AGENCY (MS Conseil → chaque PME ayant collecté)
 */
export async function generateContractBilling(
  contractId: string,
  periodMonth: Date = new Date()
): Promise<ContractBillingResult> {
  // Récupérer le contrat
  const contract = await prisma.contract.findUniqueOrThrow({
    where: { id: contractId },
    include: {
      assignments: {
        where: { status: "ACTIVE" },
        include: {
          organization: { select: { id: true, name: true, siret: true } },
        },
      },
    },
  })

  // Période du mois
  const start = new Date(periodMonth.getFullYear(), periodMonth.getMonth(), 1)
  const end = new Date(periodMonth.getFullYear(), periodMonth.getMonth() + 1, 0, 23, 59, 59, 999)

  const year = start.getFullYear()
  const month = String(start.getMonth() + 1).padStart(2, "0")

  // Pour chaque attribution, compter les adhésions validées ce mois
  const agencyInvoices: { id: string; number: string; total: number; orgName: string }[] = []
  let totalAdhesions = 0
  let totalRetroceded = 0

  for (const assignment of contract.assignments) {
    // Compter les adhésions de ce partenaire sur ce contrat ce mois
    const adhesions = await prisma.adhesion.findMany({
      where: {
        campaign: {
          organizationId: assignment.organizationId,
          contractId: contract.id,
        },
        status: "VALIDATED",
        validatedAt: { gte: start, lte: end },
        invoiceLineId: null, // Pas déjà facturées
      },
    })

    const count = adhesions.length
    if (count === 0) continue

    totalAdhesions += count
    const retrocessionTotal = count * contract.retrocession
    totalRetroceded += retrocessionTotal

    // Créer la facture de rétrocession (MS Conseil → PME)
    const invoiceNumber = `RET-${contract.reference.replace("CTR-", "")}-${assignment.organization.name.slice(0, 4).toUpperCase()}-${year}${month}`

    const invoice = await prisma.invoice.create({
      data: {
        organizationId: assignment.organizationId,
        number: invoiceNumber,
        periodStart: start,
        periodEnd: end,
        status: "DRAFT",
        type: "AGENCY",
        contractId: contract.id,
        totalGross: retrocessionTotal,
        totalOrgShare: 0,
        totalAgency: retrocessionTotal,
        adhesionCount: count,
        lines: {
          create: [
            {
              description: `Rétrocession ${contract.clientName} — ${count} adhésions × ${contract.retrocession}€`,
              quantity: count,
              unitPrice: contract.retrocession,
              total: retrocessionTotal,
              type: "AGENCY_MARGIN",
            },
          ],
        },
      },
    })

    // Marquer les adhésions comme facturées
    await prisma.adhesion.updateMany({
      where: { id: { in: adhesions.map((a) => a.id) } },
      data: { invoiceLineId: invoice.id },
    })

    agencyInvoices.push({
      id: invoice.id,
      number: invoiceNumber,
      total: retrocessionTotal,
      orgName: assignment.organization.name,
    })
  }

  // Créer la facture client (MS Conseil → ONG)
  let clientInvoice: { id: string; number: string; total: number } | null = null

  if (totalAdhesions > 0) {
    const clientTotal = totalAdhesions * contract.pricePerAdhesion
    const clientInvoiceNumber = `CLI-${contract.reference.replace("CTR-", "")}-${year}${month}`
    const margin = clientTotal - totalRetroceded

    const inv = await prisma.invoice.create({
      data: {
        // L'org de la facture client = première org du contrat (ou créer un org ONG)
        // Pour l'instant on stocke sur la première attribution
        organizationId: contract.assignments[0]?.organizationId || "",
        number: clientInvoiceNumber,
        periodStart: start,
        periodEnd: end,
        status: "DRAFT",
        type: "CLIENT",
        contractId: contract.id,
        totalGross: clientTotal,
        totalOrgShare: totalRetroceded,
        totalAgency: margin,
        adhesionCount: totalAdhesions,
        lines: {
          create: [
            {
              description: `Collecte face-à-face ${contract.clientName} — ${totalAdhesions} adhésions × ${contract.pricePerAdhesion}€`,
              quantity: totalAdhesions,
              unitPrice: contract.pricePerAdhesion,
              total: clientTotal,
              type: "ADHESION_REVENUE",
            },
          ],
        },
      },
    })

    clientInvoice = { id: inv.id, number: clientInvoiceNumber, total: clientTotal }
  }

  return {
    clientInvoice,
    agencyInvoices,
    summary: {
      totalAdhesions,
      totalClientBilled: totalAdhesions * contract.pricePerAdhesion,
      totalRetroceded,
      totalMargin: totalAdhesions * contract.msMargin,
    },
  }
}

/**
 * Générer la facturation mensuelle de TOUS les contrats actifs
 */
export async function generateAllContractsBilling(
  periodMonth: Date = new Date()
): Promise<{ contractsProcessed: number; totalMargin: number; results: ContractBillingResult[] }> {
  const activeContracts = await prisma.contract.findMany({
    where: { status: "IN_PROGRESS" },
    select: { id: true },
  })

  const results: ContractBillingResult[] = []
  let totalMargin = 0

  for (const contract of activeContracts) {
    try {
      const result = await generateContractBilling(contract.id, periodMonth)
      results.push(result)
      totalMargin += result.summary.totalMargin
    } catch {
      // Skip contracts with no adhesions this month
    }
  }

  return {
    contractsProcessed: results.length,
    totalMargin,
    results,
  }
}
