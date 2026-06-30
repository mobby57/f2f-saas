import PDFDocument from "pdfkit"

interface InvoicePDFData {
  number: string
  issuedAt: Date
  periodStart: Date
  periodEnd: Date
  organization: {
    name: string
    siret?: string | null
    address?: string | null
    email?: string | null
  }
  lines: {
    description: string
    quantity: number
    unitPrice: number
    total: number
  }[]
  totalGross: number
  totalOrgShare: number
  totalAgency: number
  adhesionCount: number
}

/**
 * Generate a PDF invoice and return it as a Buffer.
 */
export async function generateInvoicePDF(data: InvoicePDFData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 })
    const chunks: Buffer[] = []

    doc.on("data", (chunk: Buffer) => chunks.push(chunk))
    doc.on("end", () => resolve(Buffer.concat(chunks)))
    doc.on("error", reject)

    // Header
    doc
      .fontSize(20)
      .font("Helvetica-Bold")
      .text("F2F Manager", 50, 50)
      .fontSize(9)
      .font("Helvetica")
      .text("MS Conseils — SIREN 939 086 773", 50, 75)
      .text("11 Rue du Pigeonnier, 57070 Metz", 50, 87)

    // Invoice info (right side)
    doc
      .fontSize(12)
      .font("Helvetica-Bold")
      .text(`FACTURE ${data.number}`, 350, 50, { align: "right" })
      .fontSize(10)
      .font("Helvetica")
      .text(`Date : ${formatDate(data.issuedAt)}`, 350, 70, { align: "right" })
      .text(
        `Période : ${formatDate(data.periodStart)} — ${formatDate(data.periodEnd)}`,
        350,
        85,
        { align: "right" }
      )

    // Separator
    doc.moveTo(50, 110).lineTo(545, 110).stroke()

    // Client info
    doc
      .fontSize(10)
      .font("Helvetica-Bold")
      .text("Facturé à :", 50, 130)
      .font("Helvetica")
      .text(data.organization.name, 50, 145)

    if (data.organization.siret) {
      doc.text(`SIRET : ${data.organization.siret}`, 50, 160)
    }
    if (data.organization.address) {
      doc.text(data.organization.address, 50, 175)
    }
    if (data.organization.email) {
      doc.text(data.organization.email, 50, 190)
    }

    // Table header
    const tableTop = 230
    doc
      .font("Helvetica-Bold")
      .fontSize(9)
      .text("Description", 50, tableTop)
      .text("Qté", 320, tableTop, { width: 50, align: "right" })
      .text("P.U. HT", 380, tableTop, { width: 70, align: "right" })
      .text("Total HT", 460, tableTop, { width: 80, align: "right" })

    doc.moveTo(50, tableTop + 15).lineTo(545, tableTop + 15).stroke()

    // Table rows
    let y = tableTop + 25
    doc.font("Helvetica").fontSize(9)

    for (const line of data.lines) {
      doc
        .text(line.description, 50, y, { width: 260 })
        .text(String(line.quantity), 320, y, { width: 50, align: "right" })
        .text(`${line.unitPrice.toFixed(2)} €`, 380, y, { width: 70, align: "right" })
        .text(`${line.total.toFixed(2)} €`, 460, y, { width: 80, align: "right" })
      y += 20
    }

    // Separator before totals
    doc.moveTo(350, y + 5).lineTo(545, y + 5).stroke()

    // Totals
    y += 15
    doc
      .font("Helvetica")
      .text(`Adhésions facturées : ${data.adhesionCount}`, 50, y)

    doc
      .text("Total brut HT", 350, y, { width: 100, align: "right" })
      .font("Helvetica-Bold")
      .text(`${data.totalGross.toFixed(2)} €`, 460, y, { width: 80, align: "right" })

    y += 18
    doc
      .font("Helvetica")
      .text("Part organisation", 350, y, { width: 100, align: "right" })
      .text(`${data.totalOrgShare.toFixed(2)} €`, 460, y, { width: 80, align: "right" })

    y += 18
    doc
      .text("Marge agence", 350, y, { width: 100, align: "right" })
      .font("Helvetica-Bold")
      .text(`${data.totalAgency.toFixed(2)} €`, 460, y, { width: 80, align: "right" })

    // Footer
    doc
      .fontSize(8)
      .font("Helvetica")
      .text(
        "MS Conseils — SIREN 939 086 773 — RCS Metz — 11 Rue du Pigeonnier, 57070 Metz",
        50,
        750,
        { align: "center" }
      )
      .text(
        "TVA non applicable, art. 293 B du CGI — Paiement à 30 jours",
        50,
        762,
        { align: "center" }
      )

    doc.end()
  })
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date)
}
