import { NextRequest, NextResponse } from "next/server"
import { OnboardingAutomation } from "@/lib/onboarding/automation.engine"
import { hasValidWebhookSecret } from "@/lib/webhook-auth"

/**
 * POST /api/onboarding/webhook
 * Réception des webhooks de paiement (Stripe / GoCardless).
 *
 * En production, vérifier la signature du webhook :
 * - Stripe: stripe.webhooks.constructEvent(body, sig, secret)
 * - GoCardless: vérifier le header X-Webhook-Signature
 */
export async function POST(request: NextRequest) {
  if (
    !hasValidWebhookSecret(
      request.headers.get("x-webhook-secret"),
      process.env.ONBOARDING_WEBHOOK_SECRET
    )
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()

    const { type, adhesionId, failureReason } = body

    if (!type || !adhesionId) {
      return NextResponse.json({ error: "type and adhesionId are required" }, { status: 400 })
    }

    let event: "payment.success" | "payment.failed"

    if (type === "payment_intent.succeeded" || type === "payment.success") {
      event = "payment.success"
    } else if (type === "payment_intent.payment_failed" || type === "payment.failed") {
      event = "payment.failed"
    } else {
      // Événement non géré
      return NextResponse.json({ received: true, handled: false })
    }

    const result = await OnboardingAutomation.handlePaymentEvent(adhesionId, event, {
      failureReason,
    })

    return NextResponse.json({ received: true, handled: true, result })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    )
  }
}
