import { NextRequest, NextResponse } from "next/server"
import { handleSignatureWebhook } from "@/lib/signature.service"

/**
 * POST /api/webhooks/signature — Callback des providers de signature électronique
 * 
 * Reçoit les événements de Yousign/DocuSign quand un document est signé/refusé/expiré.
 * Met à jour le statut du contrat en conséquence.
 */
export async function POST(request: NextRequest) {
  // Vérifier le secret webhook
  const secret = request.headers.get("x-webhook-secret") || request.headers.get("authorization")
  const expectedSecret = process.env.SIGNATURE_WEBHOOK_SECRET

  if (expectedSecret && secret !== expectedSecret && secret !== `Bearer ${expectedSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()

  try {
    await handleSignatureWebhook(body)
    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("[Signature Webhook] Error:", error)
    return NextResponse.json({ error: "Processing failed" }, { status: 500 })
  }
}
