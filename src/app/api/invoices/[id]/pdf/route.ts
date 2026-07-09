import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { generateInvoicePDF } from "@/lib/billing/pdf"

/**
 * GET /api/invoices/[id]/pdf — Download invoice as Factur-X PDF (PDF + XML)
 * 
 * Conforme norme EN 16931 / Factur-X BASIC WL
 * Obligatoire à partir du 1er septembre 2026
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session || !["ADMIN", "MANAGER"].includes(session.role)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { id } = await params
  const { searchParams } = new URL(request.url)
  const format = searchParams.get("format") // "pdf" (default), "xml", "both"

  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      organization: {
        select: { name: true, siret: true, address: true, email: true },
      },
      lines: {
        select: { description: true, quantity: true, unitPrice: true, total: true, type: true },
      },
    },
  })

  if (!invoice) {
    return NextResponse.json({ error: "Facture introuvable" }, { status: 404 })
  }

  // Tenant check
  if (session.role !== "ADMIN" && invoice.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  // TVA : MS Conseils est sous art. 293 B (pas de TVA pour l'instant)
  // Si un jour assujetti, il suffira de changer vatRate ici
  const isVATExempt = true
  const vatRate = isVATExempt ? 0 : 20
  const vatCategoryCode = isVATExempt ? "E" : "S"

  const totalHT = invoice.totalGross
  const totalVAT = isVATExempt ? 0 : totalHT * 0.2
  const totalTTC = totalHT + totalVAT

  const result = await generateInvoicePDF({
    number: invoice.number,
    issuedAt: invoice.issuedAt || invoice.createdAt,
    periodStart: invoice.periodStart,
    periodEnd: invoice.periodEnd,
    seller: {
      name: "MS Conseils",
      siret: "93908677300015",
      vatNumber: isVATExempt ? undefined : "FR32939086773",
      address: "11 Rue du Pigeonnier",
      postalCode: "57070",
      city: "Metz",
      email: "facturation@f2f-manager.fr",
    },
    buyer: {
      name: invoice.organization.name,
      siret: invoice.organization.siret,
      address: invoice.organization.address,
      email: invoice.organization.email,
    },
    lines: invoice.lines.map((line) => ({
      description: line.description,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      total: line.total,
      vatRate,
      vatCategoryCode,
    })),
    totalHT,
    totalVAT,
    totalTTC,
    adhesionCount: invoice.adhesionCount,
    contractReference: invoice.contractId || undefined,
    legalMentions: isVATExempt
      ? ["TVA non applicable, art. 293 B du CGI", "Paiement à 30 jours par virement bancaire"]
      : ["Paiement à 30 jours par virement bancaire"],
  })

  // Retourner selon le format demandé
  if (format === "xml") {
    return new NextResponse(result.xml, {
      headers: {
        "Content-Type": "application/xml",
        "Content-Disposition": `attachment; filename="factur-x-${invoice.number}.xml"`,
      },
    })
  }

  if (format === "both") {
    return NextResponse.json({
      pdf: result.pdf.toString("base64"),
      xml: result.xml,
      invoiceNumber: invoice.number,
    })
  }

  // Default: PDF
  const uint8 = new Uint8Array(result.pdf)
  return new NextResponse(uint8, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoice.number}.pdf"`,
      "Content-Length": String(result.pdf.length),
    },
  })
}
