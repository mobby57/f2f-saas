import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { generateInvoicePDF } from "@/lib/billing/pdf"

/**
 * GET /api/invoices/[id]/pdf — Download invoice as PDF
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

  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      organization: {
        select: { name: true, siret: true, address: true, email: true },
      },
      lines: {
        select: { description: true, quantity: true, unitPrice: true, total: true },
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

  const pdfBuffer = await generateInvoicePDF({
    number: invoice.number,
    issuedAt: invoice.issuedAt || invoice.createdAt,
    periodStart: invoice.periodStart,
    periodEnd: invoice.periodEnd,
    organization: invoice.organization,
    lines: invoice.lines,
    totalGross: invoice.totalGross,
    totalOrgShare: invoice.totalOrgShare,
    totalAgency: invoice.totalAgency,
    adhesionCount: invoice.adhesionCount,
  })

  // Convert Buffer to Uint8Array for NextResponse compatibility
  const uint8 = new Uint8Array(pdfBuffer)

  return new NextResponse(uint8, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoice.number}.pdf"`,
      "Content-Length": String(pdfBuffer.length),
    },
  })
}
