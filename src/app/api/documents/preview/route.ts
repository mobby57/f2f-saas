import { NextRequest, NextResponse } from "next/server"
import { getTenantContext } from "@/lib/tenant"
import { prisma } from "@/lib/prisma"
import { generateInvoicePDF, type InvoicePDFData } from "@/lib/billing/pdf"

/**
 * GET /api/documents/preview?type=invoice&id=xxx
 * 
 * Prévisualise un document avant téléchargement
 * Retourne :
 * - Le PDF généré (Buffer)
 * - Les métadonnées (nombre de pages estimé, taille)
 */
export async function GET(req: NextRequest) {
  const ctx = await getTenantContext()
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const type = searchParams.get("type") // "invoice"
  const id = searchParams.get("id") // invoice.id

  if (!type || !id) {
    return NextResponse.json(
      { error: "Missing type or id parameter" },
      { status: 400 }
    )
  }

  try {
    if (type === "invoice") {
      return await previewInvoice(id, ctx)
    }

    return NextResponse.json(
      { error: `Document type '${type}' not supported` },
      { status: 400 }
    )
  } catch (error) {
    console.error("Preview error:", error)
    return NextResponse.json(
      { error: "Failed to generate preview" },
      { status: 500 }
    )
  }
}

/**
 * Prévisualise une facture
 */
async function previewInvoice(invoiceId: string, ctx: any) {
  // Vérifier que l'invoice appartient à la tenant
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: {
      organization: true,
      lines: true,
    },
  })

  if (!invoice) {
    return NextResponse.json(
      { error: "Invoice not found" },
      { status: 404 }
    )
  }

  // Vérifier l'accès (tenant / organization)
  if (invoice.organizationId !== ctx.organizationId) {
    return NextResponse.json(
      { error: "Access denied" },
      { status: 403 }
    )
  }

  try {
    // Préparer les données pour la génération PDF
    const pdfData: InvoicePDFData = {
      number: invoice.number,
      typeCode: "380", // Standard invoice
      issuedAt: invoice.issuedAt || new Date(),
      dueDate: invoice.paidAt || undefined,
      periodStart: invoice.periodStart,
      periodEnd: invoice.periodEnd,
      seller: {
        name: "MS Conseils",
        siret: "93908677300015",
        vatNumber: "FR32939086773",
        address: "11 Rue du Pigeonnier",
        postalCode: "57070",
        city: "Metz",
        email: "facturation@f2f-manager.fr",
        iban: "FR76 1046 7595 0000 3000 3751 100",
        bic: "PCHQFRPP",
      },
      buyer: {
        name: invoice.organization.name,
        siret: invoice.organization.siret || null,
        address: invoice.organization.address || null,
        email: invoice.organization.email || null,
      },
      lines: invoice.lines.map((line: any) => ({
        description: line.description,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        total: line.total,
        vatRate: 20, // Default 20%
      })),
      totalHT: invoice.totalGross || 0,
      totalVAT: 0, // À calculer
      totalTTC: invoice.totalGross || 0,
      adhesionCount: invoice.adhesionCount || 0,
    }

    // Générer le PDF
    const { pdf } = await generateInvoicePDF(pdfData)

    // Retourner le PDF avec métadonnées
    const response = new NextResponse(pdf as any)
    response.headers.set("Content-Type", "application/pdf")
    response.headers.set("Content-Disposition", `inline; filename="preview-${invoice.number}.pdf"`)
    response.headers.set("X-Document-Type", "preview")
    response.headers.set("X-Document-Size", String(pdf.length))
    response.headers.set("X-Document-Pages", "1") // Estimation simple

    return response
  } catch (error) {
    console.error("Invoice preview error:", error)
    return NextResponse.json(
      { error: "Failed to generate invoice preview" },
      { status: 500 }
    )
  }
}
