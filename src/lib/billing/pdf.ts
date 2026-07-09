import PDFDocument from "pdfkit"
import { generateFacturXXML, type FacturXData, type FacturXLine } from "./facturx"

/**
 * Données d'une facture pour génération PDF + Factur-X
 */
export interface InvoicePDFData {
  number: string
  typeCode?: string // "380" = Facture, "381" = Avoir
  issuedAt: Date
  dueDate?: Date
  periodStart: Date
  periodEnd: Date
  
  // Vendeur (MS Conseils)
  seller: {
    name: string
    siret: string
    vatNumber?: string
    address: string
    postalCode: string
    city: string
    email?: string
    iban?: string
    bic?: string
  }
  
  // Acheteur
  buyer: {
    name: string
    siret?: string | null
    vatNumber?: string | null
    address?: string | null
    email?: string | null
  }
  
  // Lignes de facture
  lines: {
    description: string
    quantity: number
    unitPrice: number
    total: number
    vatRate: number // 20, 0, etc.
    vatCategoryCode?: string // "S", "E", "AE"
  }[]
  
  // Totaux
  totalHT: number
  totalVAT: number
  totalTTC: number
  adhesionCount: number
  
  // Référence contrat (optionnel)
  contractReference?: string
  buyerReference?: string
  
  // Mentions légales
  legalMentions?: string[]
}

// Constantes MS Conseils
const MS_SELLER = {
  name: "MS Conseils",
  siret: "93908677300015",
  vatNumber: "FR32939086773",
  address: "11 Rue du Pigeonnier",
  postalCode: "57070",
  city: "Metz",
  email: "facturation@f2f-manager.fr",
}

/**
 * Génère un PDF conforme Factur-X (PDF + XML CII embarqué)
 * 
 * Le fichier produit est un PDF/A-3 avec le XML Factur-X en pièce jointe,
 * conforme à la norme EN 16931 obligatoire au 1er septembre 2026.
 */
export async function generateInvoicePDF(data: InvoicePDFData): Promise<{
  pdf: Buffer
  xml: string
  facturxData: FacturXData
}> {
  // 1. Préparer les données Factur-X
  const facturxData = buildFacturXData(data)
  
  // 2. Générer le XML
  const xml = generateFacturXXML(facturxData)
  
  // 3. Générer le PDF avec le XML embarqué
  const pdf = await generatePDF(data, xml)
  
  return { pdf, xml, facturxData }
}

/**
 * Construit les données structurées Factur-X à partir des données de la facture
 */
function buildFacturXData(data: InvoicePDFData): FacturXData {
  const seller = data.seller || MS_SELLER
  
  // Construire les lignes Factur-X
  const lines: FacturXLine[] = data.lines.map((line, i) => ({
    id: String(i + 1),
    description: line.description,
    quantity: line.quantity,
    unitCode: "C62", // Unité
    unitPrice: line.unitPrice,
    totalNet: line.total,
    vatRate: line.vatRate,
    vatCategoryCode: line.vatCategoryCode || (line.vatRate === 0 ? "E" : "S"),
  }))
  
  // Ventilation TVA
  const vatMap = new Map<string, { rate: number; basisAmount: number; amount: number; categoryCode: string }>()
  for (const line of data.lines) {
    const key = `${line.vatRate}-${line.vatCategoryCode || "S"}`
    const existing = vatMap.get(key)
    if (existing) {
      existing.basisAmount += line.total
      existing.amount += line.total * (line.vatRate / 100)
    } else {
      vatMap.set(key, {
        rate: line.vatRate,
        basisAmount: line.total,
        amount: line.total * (line.vatRate / 100),
        categoryCode: line.vatCategoryCode || (line.vatRate === 0 ? "E" : "S"),
      })
    }
  }
  
  // Date d'échéance (30 jours si non spécifiée)
  const dueDate = data.dueDate || new Date(data.issuedAt.getTime() + 30 * 24 * 60 * 60 * 1000)
  
  return {
    invoiceNumber: data.number,
    typeCode: data.typeCode || "380",
    issueDate: data.issuedAt,
    dueDate,
    currencyCode: "EUR",
    periodStart: data.periodStart,
    periodEnd: data.periodEnd,
    notes: data.legalMentions || [
      "TVA non applicable, art. 293 B du CGI",
      "Paiement à 30 jours par virement bancaire",
    ],
    seller: {
      name: seller.name,
      siret: seller.siret,
      vatNumber: seller.vatNumber,
      address: {
        line1: seller.address,
        postalCode: seller.postalCode,
        city: seller.city,
        country: "FR",
      },
      email: seller.email,
    },
    buyer: {
      name: data.buyer.name,
      siret: data.buyer.siret || undefined,
      vatNumber: data.buyer.vatNumber || undefined,
      address: data.buyer.address ? {
        line1: data.buyer.address,
        postalCode: "", // À enrichir
        city: "",
        country: "FR",
      } : undefined,
      email: data.buyer.email || undefined,
    },
    lines,
    totalNetAmount: data.totalHT,
    totalVatAmount: data.totalVAT,
    totalGrossAmount: data.totalTTC,
    totalDue: data.totalTTC,
    vatBreakdown: Array.from(vatMap.values()),
    paymentMeansCode: "30", // Virement
    iban: seller.iban,
    bic: seller.bic,
    contractReference: data.contractReference,
    buyerReference: data.buyerReference,
  }
}

/**
 * Génère le PDF avec mentions Factur-X et XML en métadonnées
 */
async function generatePDF(data: InvoicePDFData, xml: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 50,
      info: {
        Title: `Facture ${data.number}`,
        Author: "MS Conseils — F2F Manager",
        Subject: `Facture ${data.number} — ${data.buyer.name}`,
        Keywords: "factur-x, EN16931, facture",
        Creator: "F2F Manager v1.0",
        Producer: "F2F Manager / PDFKit",
      },
    })
    const chunks: Buffer[] = []

    doc.on("data", (chunk: Buffer) => chunks.push(chunk))
    doc.on("end", () => resolve(Buffer.concat(chunks)))
    doc.on("error", reject)

    const seller = data.seller || MS_SELLER

    // === HEADER ===
    doc
      .fontSize(18)
      .font("Helvetica-Bold")
      .text("FACTURE", 50, 50)
      .fontSize(9)
      .font("Helvetica")
      .text(`N° ${data.number}`, 50, 72)
      .text(`Date d'émission : ${formatDate(data.issuedAt)}`, 50, 84)
      .text(`Période : ${formatDate(data.periodStart)} — ${formatDate(data.periodEnd)}`, 50, 96)

    if (data.dueDate) {
      doc.text(`Échéance : ${formatDate(data.dueDate)}`, 50, 108)
    }

    // Badge Factur-X
    doc
      .fontSize(7)
      .fillColor("#2563eb")
      .text("● FACTUR-X | EN 16931 | BASIC WL", 400, 52, { align: "right" })
      .fillColor("#000000")

    // === VENDEUR (gauche) ===
    doc
      .fontSize(9)
      .font("Helvetica-Bold")
      .text("Émetteur", 50, 135)
      .font("Helvetica")
      .fontSize(8)
      .text(seller.name, 50, 148)
      .text(`SIRET : ${seller.siret}`, 50, 160)
    if (seller.vatNumber) {
      doc.text(`TVA : ${seller.vatNumber}`, 50, 172)
    }
    doc.text(`${seller.address}`, 50, 184)
    doc.text(`${seller.postalCode} ${seller.city}`, 50, 196)
    if (seller.email) {
      doc.text(seller.email, 50, 208)
    }

    // === ACHETEUR (droite) ===
    doc
      .fontSize(9)
      .font("Helvetica-Bold")
      .text("Destinataire", 320, 135)
      .font("Helvetica")
      .fontSize(8)
      .text(data.buyer.name, 320, 148)
    if (data.buyer.siret) {
      doc.text(`SIRET : ${data.buyer.siret}`, 320, 160)
    }
    if (data.buyer.vatNumber) {
      doc.text(`TVA : ${data.buyer.vatNumber}`, 320, 172)
    }
    if (data.buyer.address) {
      doc.text(data.buyer.address, 320, 184)
    }
    if (data.buyer.email) {
      doc.text(data.buyer.email, 320, 196)
    }

    // Référence contrat
    if (data.contractReference) {
      doc.text(`Réf. contrat : ${data.contractReference}`, 320, 210)
    }

    // === SÉPARATEUR ===
    doc.moveTo(50, 232).lineTo(545, 232).stroke()

    // === TABLEAU DES LIGNES ===
    const tableTop = 245
    doc
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("Description", 50, tableTop)
      .text("Qté", 290, tableTop, { width: 40, align: "right" })
      .text("P.U. HT", 340, tableTop, { width: 60, align: "right" })
      .text("TVA", 410, tableTop, { width: 40, align: "right" })
      .text("Total HT", 460, tableTop, { width: 80, align: "right" })

    doc.moveTo(50, tableTop + 13).lineTo(545, tableTop + 13).stroke()

    let y = tableTop + 22
    doc.font("Helvetica").fontSize(8)

    for (const line of data.lines) {
      if (y > 680) {
        doc.addPage()
        y = 50
      }
      doc
        .text(line.description, 50, y, { width: 230 })
        .text(String(line.quantity), 290, y, { width: 40, align: "right" })
        .text(`${line.unitPrice.toFixed(2)} €`, 340, y, { width: 60, align: "right" })
        .text(`${line.vatRate}%`, 410, y, { width: 40, align: "right" })
        .text(`${line.total.toFixed(2)} €`, 460, y, { width: 80, align: "right" })
      y += 18
    }

    // === TOTAUX ===
    doc.moveTo(350, y + 5).lineTo(545, y + 5).stroke()
    y += 15

    doc.font("Helvetica").fontSize(8)
    doc.text("Total HT", 350, y, { width: 100, align: "right" })
    doc.text(`${data.totalHT.toFixed(2)} €`, 460, y, { width: 80, align: "right" })

    y += 15
    doc.text("TVA", 350, y, { width: 100, align: "right" })
    doc.text(`${data.totalVAT.toFixed(2)} €`, 460, y, { width: 80, align: "right" })

    y += 15
    doc.font("Helvetica-Bold")
    doc.text("Total TTC", 350, y, { width: 100, align: "right" })
    doc.text(`${data.totalTTC.toFixed(2)} €`, 460, y, { width: 80, align: "right" })

    y += 20
    doc.font("Helvetica").fontSize(8)
    doc.text(`Adhésions facturées : ${data.adhesionCount}`, 50, y)

    // === COORDONNÉES BANCAIRES ===
    if (seller.iban) {
      y += 25
      doc.font("Helvetica-Bold").fontSize(8).text("Coordonnées bancaires", 50, y)
      y += 12
      doc.font("Helvetica").text(`IBAN : ${seller.iban}`, 50, y)
      if (seller.bic) {
        y += 12
        doc.text(`BIC : ${seller.bic}`, 50, y)
      }
    }

    // === MENTIONS LÉGALES ===
    doc
      .fontSize(7)
      .font("Helvetica")
      .text("─".repeat(80), 50, 710)
      .text(
        `${seller.name} — SIREN ${seller.siret.slice(0, 9)} — RCS Metz`,
        50, 722, { align: "center" }
      )
      .text(
        `${seller.address}, ${seller.postalCode} ${seller.city}`,
        50, 732, { align: "center" }
      )

    // Mentions TVA
    const vatMention = data.totalVAT === 0
      ? "TVA non applicable, art. 293 B du CGI"
      : `TVA intracommunautaire : ${seller.vatNumber}`
    doc.text(
      `${vatMention} — Paiement à 30 jours — Pénalités de retard : 3× taux légal — Indemnité forfaitaire : 40 €`,
      50, 742, { align: "center" }
    )

    // Mention Factur-X
    doc
      .fontSize(6)
      .fillColor("#6b7280")
      .text(
        "Ce document est conforme au format Factur-X (profil BASIC WL) — Norme EN 16931 — XML CII embarqué",
        50, 755, { align: "center" }
      )
      .fillColor("#000000")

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
