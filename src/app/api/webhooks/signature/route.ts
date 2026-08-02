import { NextRequest, NextResponse } from "next/server"
import { handleSignatureWebhook } from "@/lib/signature.service"
import { logger } from "@/lib/logger"
import { hasValidWebhookSecret } from "@/lib/webhook-auth"

/**
 * POST /api/webhooks/signature — Callback des providers de signature électronique
 *
 * Reçoit les événements de Yousign/DocuSign quand un document est signé/refusé/expiré.
 * Met à jour le statut du contrat en conséquence.
 */
export async function POST(request: NextRequest) {
  if (
    !hasValidWebhookSecret(
      request.headers.get("x-webhook-secret"),
      process.env.SIGNATURE_WEBHOOK_SECRET
    )
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()

  try {
    await handleSignatureWebhook(body)
    return NextResponse.json({ received: true })
  } catch (error) {
    logger.error({ error }, "Signature webhook processing failed")
    return NextResponse.json({ error: "Processing failed" }, { status: 500 })
  }
}
