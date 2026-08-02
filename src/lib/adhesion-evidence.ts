import { createHash } from "crypto"
import PDFDocument from "pdfkit"

export interface AdhesionEvidenceDocument {
  adhesionId: string
  donorName: string
  donorEmail: string
  iban: string
  monthlyAmount: number
  campaignName: string
  organizationName: string
  legalText: string
  signedAt: Date
  templateVersionHash: string
  signatureHash: string
  signatureDataUrl?: string
}

export function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex")
}

export function maskIban(iban: string): string {
  return iban.length > 8 ? `${iban.slice(0, 4)} •••• •••• ${iban.slice(-4)}` : "••••"
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }
    return entities[character]
  })
}

export function generateAdhesionEvidencePdf(data: AdhesionEvidenceDocument): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 })
    const chunks: Buffer[] = []
    doc.on("data", (chunk: Buffer) => chunks.push(chunk))
    doc.on("end", () => resolve(Buffer.concat(chunks)))
    doc.on("error", reject)

    doc
      .fontSize(18)
      .font("Helvetica-Bold")
      .text("Récapitulatif d'adhésion et mandat de prélèvement")
      .moveDown(0.5)
      .fontSize(9)
      .font("Helvetica")
      .text(`Référence de preuve : ${data.adhesionId}`)
      .text(`Signé le : ${data.signedAt.toLocaleString("fr-FR")}`)
      .moveDown()
      .font("Helvetica-Bold")
      .text("Association créancière")
      .font("Helvetica")
      .text(data.organizationName)
      .moveDown()
      .font("Helvetica-Bold")
      .text("Donateur")
      .font("Helvetica")
      .text(`${data.donorName} — ${data.donorEmail}`)
      .text(`Campagne : ${data.campaignName}`)
      .moveDown()
      .font("Helvetica-Bold")
      .text("Mandat")
      .font("Helvetica")
      .text(`Montant récurrent : ${data.monthlyAmount.toFixed(2)} EUR / mois`)
      .text(`IBAN : ${maskIban(data.iban)}`)
      .moveDown()
      .font("Helvetica-Bold")
      .text("Mentions fournies par l'association")
      .font("Helvetica")
      .text(data.legalText)
      .moveDown()

    if (data.signatureDataUrl) {
      const base64 = data.signatureDataUrl.replace(/^data:image\/png;base64,/, "")
      try {
        doc.image(Buffer.from(base64, "base64"), { fit: [220, 100] })
      } catch {
        doc.text("Signature capturée — rendu indisponible dans ce document.")
      }
    }

    doc
      .moveDown()
      .fontSize(7)
      .fillColor("#4b5563")
      .text(`Empreinte du texte : ${data.templateVersionHash}`)
      .text(`Empreinte de signature : ${data.signatureHash}`)
      .text("Ce récapitulatif conserve les éléments capturés à la signature. Il ne remplace pas la validation juridique des mentions par l'association.")
      .end()
  })
}

export function adhesionEvidenceEmail(
  data: AdhesionEvidenceDocument,
  recipient: "donor" | "client"
): { subject: string; html: string; text: string } {
  const recipientText =
    recipient === "donor"
      ? "Vous trouverez ci-joint votre récapitulatif d'adhésion."
      : "Vous trouverez ci-joint une copie opérationnelle du récapitulatif d'adhésion."
  const safeName = escapeHtml(data.donorName)
  const safeOrganization = escapeHtml(data.organizationName)

  return {
    subject: `Récapitulatif d'adhésion — ${safeOrganization}`,
    html: `<p>Bonjour,</p><p>${recipientText}</p><p><strong>Donateur :</strong> ${safeName}<br><strong>Montant :</strong> ${data.monthlyAmount.toFixed(2)} EUR / mois<br><strong>Référence :</strong> ${data.adhesionId}</p><p>L'IBAN est masqué dans cet e-mail. Le PDF joint contient le récapitulatif de preuve.</p>`,
    text: `${recipientText}\n\nDonateur : ${data.donorName}\nMontant : ${data.monthlyAmount.toFixed(2)} EUR / mois\nRéférence : ${data.adhesionId}\n\nL'IBAN est masqué dans cet e-mail. Le PDF joint contient le récapitulatif de preuve.`,
  }
}
