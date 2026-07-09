import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * POST /api/webhooks/crm — Webhook entrant CRM (Salesforce/HubSpot → F2F Manager)
 * 
 * Reçoit les événements du CRM de l'ONG :
 * - Annulation de don (donateur a résilié)
 * - Changement de coordonnées
 * - Échec de prélèvement confirmé
 * 
 * Authentification : Header X-Webhook-Secret
 */
export async function POST(request: NextRequest) {
  // Vérifier le secret webhook
  const secret = request.headers.get("x-webhook-secret")
  const expectedSecret = process.env.CRM_WEBHOOK_SECRET

  if (!expectedSecret || secret !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const { event, provider, data } = body

  // Log l'événement entrant
  await prisma.auditLog.create({
    data: {
      action: `crm.inbound.${event}`,
      resource: "adhesion",
      resourceId: data?.externalId || data?.adhesionId || null,
      details: JSON.stringify({ provider, event, data }),
      status: "SUCCESS",
    },
  })

  switch (event) {
    case "donation.cancelled": {
      // Le donateur a annulé côté CRM → marquer l'adhésion comme annulée
      const adhesionId = data.externalId || data.adhesionId
      if (adhesionId) {
        await prisma.adhesion.update({
          where: { id: adhesionId },
          data: {
            status: "CANCELLED",
            cancelledAt: new Date(),
            cancellationReason: data.reason || "Annulation via CRM",
          },
        })
      }
      return NextResponse.json({ processed: true, action: "adhesion_cancelled" })
    }

    case "donation.payment_failed": {
      // Échec de prélèvement remonté par le CRM
      const adhesionId = data.externalId || data.adhesionId
      if (adhesionId) {
        const onboarding = await prisma.donorOnboarding.findUnique({
          where: { adhesionId },
        })
        if (onboarding) {
          await prisma.donorOnboarding.update({
            where: { id: onboarding.id },
            data: {
              firstDebitResult: data.failureReason || "TECHNICAL_ERROR",
              status: "FIRST_DEBIT_FAILED",
            },
          })
        }
      }
      return NextResponse.json({ processed: true, action: "debit_failed_recorded" })
    }

    case "contact.updated": {
      // Mise à jour des coordonnées du donateur depuis le CRM
      const adhesionId = data.externalId || data.adhesionId
      if (adhesionId && data.changes) {
        const updateData: any = {}
        if (data.changes.email) updateData.donorEmail = data.changes.email
        if (data.changes.phone) updateData.donorPhone = data.changes.phone
        if (data.changes.address) updateData.donorAddress = data.changes.address

        if (Object.keys(updateData).length > 0) {
          await prisma.adhesion.update({
            where: { id: adhesionId },
            data: updateData,
          })
        }
      }
      return NextResponse.json({ processed: true, action: "contact_updated" })
    }

    case "donation.payment_success": {
      // Confirmation du premier prélèvement réussi
      const adhesionId = data.externalId || data.adhesionId
      if (adhesionId) {
        await prisma.adhesion.update({
          where: { id: adhesionId },
          data: { oneMonthOk: true },
        })

        const onboarding = await prisma.donorOnboarding.findUnique({
          where: { adhesionId },
        })
        if (onboarding) {
          await prisma.donorOnboarding.update({
            where: { id: onboarding.id },
            data: {
              firstDebitResult: "SUCCESS",
              firstDebitAt: new Date(),
              status: "FIRST_DEBIT_OK",
            },
          })
        }
      }
      return NextResponse.json({ processed: true, action: "debit_success_recorded" })
    }

    default:
      return NextResponse.json({ processed: false, reason: `Unknown event: ${event}` }, { status: 400 })
  }
}
