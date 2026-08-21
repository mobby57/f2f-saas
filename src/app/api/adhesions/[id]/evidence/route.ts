import { NextResponse } from "next/server"
import { apiHandler } from "@/lib/api-handler"
import { prisma } from "@/lib/prisma"
import { generateAdhesionEvidencePdf } from "@/lib/adhesion-evidence"

export const GET = apiHandler(
  { roles: ["ADMIN", "MANAGER", "CLIENT", "FIELD"] },
  async (_request, { session, params }) => {
    const adhesion = await prisma.adhesion.findUnique({
      where: { id: params.id },
      include: {
        evidence: true,
        campaign: {
          select: { name: true, organizationId: true, organization: { select: { name: true } } },
        },
      },
    })
    if (!adhesion?.evidence) {
      return NextResponse.json({ error: "Preuve d'adhésion introuvable" }, { status: 404 })
    }
    if (
      session.role !== "ADMIN" &&
      adhesion.campaign.organizationId !== session.organizationId
    ) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }
    if (session.role === "FIELD" && adhesion.recruiterId !== session.id) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }

    const pdf = await generateAdhesionEvidencePdf({
      adhesionId: adhesion.id,
      donorName: `${adhesion.donorFirstName} ${adhesion.donorLastName}`,
      donorEmail: adhesion.donorEmail,
      iban: adhesion.iban,
      monthlyAmount: adhesion.monthlyAmount,
      campaignName: adhesion.campaign.name,
      organizationName: adhesion.campaign.organization?.name ?? "Association",
      legalText: adhesion.evidence.legalTextSnapshot,
      signedAt: adhesion.evidence.signedAt,
      templateVersionHash: adhesion.evidence.templateVersionHash,
      signatureHash: adhesion.evidence.signatureHash,
      signatureDataUrl: adhesion.evidence.signatureDataUrl,
    })

    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="adhesion-${adhesion.id}.pdf"`,
        "Content-Length": String(pdf.length),
      },
    })
  }
)
