/**
 * Contract PDF Generator
 * 
 * Génère un document juridique professionnel en PDF à partir des clauses résolues.
 * 
 * Structure du document :
 * - Page de garde avec logos et parties
 * - Table des matières
 * - Corps du contrat (articles numérotés)
 * - Annexes
 * - Page de signature
 */

import PDFDocument from "pdfkit"
import type { ResolvedClause } from "./templates"
import type { ContractVariables } from "./templates"

// ─── CONSTANTES DE STYLE ────────────────────────────────────────────────────

const FONTS = {
  title: "Helvetica-Bold",
  heading: "Helvetica-Bold",
  body: "Helvetica",
  italic: "Helvetica-Oblique",
}

const COLORS = {
  primary: "#1a1a2e",
  secondary: "#2563eb",
  text: "#333333",
  muted: "#666666",
  border: "#e2e8f0",
}

const MARGINS = { top: 72, bottom: 72, left: 72, right: 72 }

// ─── PDF GENERATION ─────────────────────────────────────────────────────────

export interface ContractPDFOptions {
  title: string
  reference: string
  clauses: ResolvedClause[]
  variables: ContractVariables
  includeTableOfContents?: boolean
  includeCoverPage?: boolean
  watermark?: string // "BROUILLON", "CONFIDENTIEL"
}

export async function generateContractPDF(options: ContractPDFOptions): Promise<Buffer> {
  const { title, reference, clauses, variables, watermark } = options

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    const doc = new PDFDocument({
      size: "A4",
      margins: MARGINS,
      info: {
        Title: title,
        Author: "MS Conseils — F2F Manager",
        Subject: `Convention ${reference}`,
        Creator: "F2F Manager v1.0",
      },
    })

    doc.on("data", (chunk: Buffer) => chunks.push(chunk))
    doc.on("end", () => resolve(Buffer.concat(chunks)))
    doc.on("error", reject)

    // ── Page de garde ─────────────────────────────────────────────
    renderCoverPage(doc, title, reference, variables)

    // ── Watermark si brouillon ────────────────────────────────────
    if (watermark) {
      applyWatermark(doc, watermark)
    }

    // ── Corps du contrat ──────────────────────────────────────────
    doc.addPage()
    renderHeader(doc, reference)

    let isFirstClause = true
    for (const clause of clauses) {
      if (clause.category === "ANNEXE") continue // annexes à part

      if (!isFirstClause) {
        doc.moveDown(1)
      }
      renderClause(doc, clause, watermark)
      isFirstClause = false
    }

    // ── Annexes ───────────────────────────────────────────────────
    const annexes = clauses.filter((c) => c.category === "ANNEXE")
    if (annexes.length > 0) {
      doc.addPage()
      renderHeader(doc, reference)
      doc.font(FONTS.title).fontSize(16).fillColor(COLORS.primary)
        .text("ANNEXES", { align: "center" })
      doc.moveDown(2)

      for (const annex of annexes) {
        renderClause(doc, annex, watermark)
        doc.moveDown(1.5)
      }
    }

    // ── Footer sur chaque page ────────────────────────────────────
    const totalPages = doc.bufferedPageRange().count
    for (let i = 0; i < totalPages; i++) {
      doc.switchToPage(i)
      renderFooter(doc, reference, i + 1, totalPages)
    }

    doc.end()
  })
}

// ─── RENDER FUNCTIONS ───────────────────────────────────────────────────────

function renderCoverPage(
  doc: PDFKit.PDFDocument,
  title: string,
  reference: string,
  variables: ContractVariables
) {
  // En-tête MS Conseils
  doc.font(FONTS.heading).fontSize(10).fillColor(COLORS.muted)
    .text("MS CONSEILS — SIREN 939 086 773", MARGINS.left, 40, { align: "right" })

  // Ligne de séparation
  doc.moveTo(MARGINS.left, 80)
    .lineTo(doc.page.width - MARGINS.right, 80)
    .strokeColor(COLORS.secondary)
    .lineWidth(2)
    .stroke()

  // Titre principal
  doc.moveDown(8)
  doc.font(FONTS.title).fontSize(24).fillColor(COLORS.primary)
    .text(title, { align: "center" })

  doc.moveDown(1)
  doc.font(FONTS.body).fontSize(12).fillColor(COLORS.muted)
    .text(`Référence : ${reference}`, { align: "center" })

  // Parties
  doc.moveDown(4)
  doc.font(FONTS.heading).fontSize(11).fillColor(COLORS.text)
    .text("ENTRE", { align: "center" })

  doc.moveDown(1)
  doc.font(FONTS.body).fontSize(11).fillColor(COLORS.text)
  doc.text(`MS Conseils`, { align: "center" })
  doc.font(FONTS.italic).text(`SIREN ${variables.msSiret}`, { align: "center" })
  doc.font(FONTS.italic).text(variables.msAddress, { align: "center" })

  doc.moveDown(1)
  doc.font(FONTS.heading).fontSize(11).text("ET", { align: "center" })

  doc.moveDown(1)
  doc.font(FONTS.body).fontSize(11)
  doc.text(variables.clientName, { align: "center" })
  if (variables.clientSiret) {
    doc.font(FONTS.italic).text(`SIRET ${variables.clientSiret}`, { align: "center" })
  }
  if (variables.clientAddress) {
    doc.font(FONTS.italic).text(variables.clientAddress, { align: "center" })
  }

  // Date
  doc.moveDown(4)
  doc.font(FONTS.body).fontSize(10).fillColor(COLORS.muted)
    .text(`Document généré le ${variables.today}`, { align: "center" })

  // Mention confidentiel
  doc.moveDown(2)
  doc.font(FONTS.italic).fontSize(9).fillColor(COLORS.muted)
    .text("Ce document est confidentiel. Sa diffusion est réservée aux parties signataires.", { align: "center" })
}

function renderHeader(doc: PDFKit.PDFDocument, reference: string) {
  const y = 40
  doc.font(FONTS.body).fontSize(8).fillColor(COLORS.muted)
    .text(`MS Conseils — ${reference}`, MARGINS.left, y)
    .text("CONFIDENTIEL", MARGINS.left, y, { align: "right" })

  doc.moveTo(MARGINS.left, 58)
    .lineTo(doc.page.width - MARGINS.right, 58)
    .strokeColor(COLORS.border)
    .lineWidth(0.5)
    .stroke()

  doc.y = 72
}

function renderClause(doc: PDFKit.PDFDocument, clause: ResolvedClause, watermark?: string) {
  // Check if we need a new page
  if (doc.y > doc.page.height - MARGINS.bottom - 100) {
    doc.addPage()
    renderHeader(doc, "")
    if (watermark) applyWatermark(doc, watermark)
  }

  // Titre de l'article
  if (clause.category !== "PREAMBULE" && clause.category !== "DIVERS") {
    doc.font(FONTS.heading).fontSize(11).fillColor(COLORS.primary)
      .text(clause.title, { underline: false })
    doc.moveDown(0.5)
  }

  // Corps
  doc.font(FONTS.body).fontSize(10).fillColor(COLORS.text)

  // Traitement des lignes (gestion des listes à puces)
  const lines = clause.body.split("\n")
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) {
      doc.moveDown(0.3)
      continue
    }

    // Détection des listes
    if (trimmed.startsWith("- ") || trimmed.startsWith("• ")) {
      doc.text(`  ${trimmed}`, { indent: 20 })
    } else if (/^\d+\.\d+\./.test(trimmed)) {
      // Sous-article (3.1., 5.2., etc.)
      doc.moveDown(0.2)
      doc.font(FONTS.body).text(trimmed, { indent: 10 })
    } else if (trimmed.startsWith("|")) {
      // Tableau simplifié (markdown) → on le rend tel quel en monospace
      doc.font("Courier").fontSize(9).text(trimmed)
      doc.font(FONTS.body).fontSize(10)
    } else {
      doc.text(trimmed)
    }
  }
}

function renderFooter(doc: PDFKit.PDFDocument, reference: string, page: number, total: number) {
  const y = doc.page.height - 40
  doc.font(FONTS.body).fontSize(8).fillColor(COLORS.muted)
    .text(
      `${reference} — Page ${page}/${total}`,
      MARGINS.left,
      y,
      { align: "center", width: doc.page.width - MARGINS.left - MARGINS.right }
    )
}

function applyWatermark(doc: PDFKit.PDFDocument, text: string) {
  doc.save()
  doc.rotate(45, { origin: [doc.page.width / 2, doc.page.height / 2] })
  doc.font(FONTS.title).fontSize(60).fillColor("#eeeeee").fillOpacity(0.3)
    .text(text, 0, doc.page.height / 3, { align: "center", width: doc.page.width })
  doc.restore()
  doc.fillOpacity(1) // reset opacity
}
