import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { apiHandler } from "@/lib/api-handler"
import { hasValidWebhookSecret } from "@/lib/webhook-auth"
import { logger } from "@/lib/logger"
import { DebitResult } from "@prisma/client"

// ─── Webhook body schema ────────────────────────────────────────────────────

const changesSchema = z.object({
  email: z.string().email().max(254).optional(),
  phone: z.string().max(30).optional(),
  address: z.string().max(500).optional(),
}).strict().optional()

const webhookDataSchema = z.object({
  externalId: z.string().max(100).optional(),
  adhesionId: z.string().max(100).optional(),
  reason: z.string().max(500).optional(),
  failureReason: z.string().max(100).optional(),
  changes: changesSchema,
}).passthrough()

const webhookBodySchema = z.object({
  event: z.enum([
    "donation.cancelled",
    "donation.payment_failed",
    "donation.payment_success",
    "contact.updated",
  ]),
  provider: z.string().max(50),
  data: webhookDataSchema,
})

/**
 * POST /api/webhooks/crm — Webhook entrant CRM (Salesforce/HubSpot → F2F Manager)
 * Authentification : Header X-Webhook-Secret
 */
export const POST = apiHandler({ public: true }, async (request) => {
  // Vérifier le secret webhook
  if (
    !hasValidWebhookSecret(request.headers.get("x-webhook-secret"), process.env.CRM_WEBHOOK_SECRET)
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const rawBody = await request.json()

  // Validate webhook payload
  const parsed = webhookBodySchema.safeParse(rawBody)
  if (!parsed.success) {
    logger.warn({ errors: parsed.error.flatten(), raw: JSON.stringify(rawBody).slice(0, 200) }, "CRM webhook: invalid payload")
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 })
  }

  const { event, provider, data } = parsed.data

  await prisma.auditLog.create({
    data: {
      action: `crm.inbound.${event}`,
      resource: "adhesion",
      resourceId: data.externalId || data.adhesionId || null,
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
          const validReasons = Object.values(DebitResult)
          const reason: DebitResult = validReasons.includes(data.failureReason as DebitResult)
            ? (data.failureReason as DebitResult)
            : DebitResult.TECHNICAL_ERROR

          await prisma.donorOnboarding.update({
            where: { id: onboarding.id },
            data: {
              firstDebitResult: reason,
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
      return NextResponse.json(
        { processed: false, reason: "Unknown event" },
        { status: 400 }
      )
  }
})
