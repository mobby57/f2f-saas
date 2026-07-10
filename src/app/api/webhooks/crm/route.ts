import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiHandler } from "@/lib/api-handler"

/**
 * POST /api/webhooks/crm — Webhook entrant CRM (Salesforce/HubSpot → F2F Manager)
 * Authentification : Header X-Webhook-Secret
 */
export const POST = apiHandler({ public: true }, async (request) => {
  // Vérifier le secret webhook
  const secret = request.headers.get("x-webhook-secret")
  const expectedSecret = process.env.CRM_WEBHOOK_SECRET

  if (!expectedSecret || secret !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const { event, provider, data } = body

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
      const adhesionId = data.externalId || data.adhesionId
      if (adhesionId && data.changes) {
        const updateData: Record<string, unknown> = {}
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
})
