import { NextRequest, NextResponse } from "next/server"
import { OnboardingAutomation } from "@/lib/onboarding/automation.engine"

/**
 * POST /api/onboarding/webhook/stripe
 * Réception des webhooks Stripe pour les événements SEPA Direct Debit.
 *
 * Configuration Stripe Dashboard :
 * 1. Developers > Webhooks > Add endpoint
 * 2. URL : https://votre-domaine.com/api/onboarding/webhook/stripe
 * 3. Événements à écouter :
 *    - payment_intent.succeeded
 *    - payment_intent.payment_failed
 *    - charge.succeeded
 *    - charge.failed
 *    - mandate.updated
 *
 * Variables d'environnement :
 *   STRIPE_WEBHOOK_SECRET=whsec_xxxx
 *   STRIPE_SECRET_KEY=sk_xxxx
 */

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get("stripe-signature")

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    )
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!webhookSecret) {
    console.error("[STRIPE WEBHOOK] STRIPE_WEBHOOK_SECRET not configured")
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 500 }
    )
  }

  // Vérifier la signature Stripe
  const isValid = await verifyStripeSignature(body, signature, webhookSecret)
  if (!isValid) {
    console.error("[STRIPE WEBHOOK] Invalid signature")
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
  }

  try {
    const event = JSON.parse(body)

    // Extraire l'adhesionId depuis les metadata Stripe
    // Lors de la création du PaymentIntent, on y met: metadata: { adhesionId: "..." }
    const adhesionId = extractAdhesionId(event)

    if (!adhesionId) {
      // Événement non lié à un onboarding — on acknowledge quand même
      return NextResponse.json({ received: true, handled: false })
    }

    let result = null

    switch (event.type) {
      case "payment_intent.succeeded":
      case "charge.succeeded":
        result = await OnboardingAutomation.handlePaymentEvent(
          adhesionId,
          "payment.success"
        )
        break

      case "payment_intent.payment_failed":
      case "charge.failed": {
        const failureReason =
          event.data?.object?.last_payment_error?.code ??
          event.data?.object?.failure_code ??
          undefined
        result = await OnboardingAutomation.handlePaymentEvent(
          adhesionId,
          "payment.failed",
          { failureReason }
        )
        break
      }

      case "mandate.updated": {
        // Mandat annulé par le donateur
        const mandateStatus = event.data?.object?.status
        if (mandateStatus === "inactive" || mandateStatus === "revoked") {
          result = await OnboardingAutomation.handlePaymentEvent(
            adhesionId,
            "payment.failed",
            { failureReason: "mandate_cancelled" }
          )
        }
        break
      }

      default:
        // Événement non géré
        return NextResponse.json({ received: true, handled: false })
    }

    return NextResponse.json({
      received: true,
      handled: true,
      eventType: event.type,
      result,
    })
  } catch (error) {
    console.error("[STRIPE WEBHOOK] Processing error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Processing error" },
      { status: 500 }
    )
  }
}

/**
 * Vérifie la signature HMAC SHA-256 du webhook Stripe.
 * Implémentation sans SDK Stripe (léger, pas de dépendance supplémentaire).
 */
async function verifyStripeSignature(
  payload: string,
  signatureHeader: string,
  secret: string
): Promise<boolean> {
  const elements = signatureHeader.split(",")
  const timestampElement = elements.find((e) => e.startsWith("t="))
  const signatureElement = elements.find((e) => e.startsWith("v1="))

  if (!timestampElement || !signatureElement) return false

  const timestamp = timestampElement.split("=")[1]
  const expectedSignature = signatureElement.split("=")[1]

  // Vérifier que le timestamp n'est pas trop ancien (5 min de tolérance)
  const now = Math.floor(Date.now() / 1000)
  const webhookTimestamp = parseInt(timestamp)
  if (Math.abs(now - webhookTimestamp) > 300) {
    console.warn("[STRIPE WEBHOOK] Timestamp too old")
    return false
  }

  // Calculer la signature attendue
  const signedPayload = `${timestamp}.${payload}`

  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )

  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(signedPayload)
  )

  const computedSignature = Array.from(new Uint8Array(signatureBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")

  // Comparaison en temps constant
  return timingSafeEqual(computedSignature, expectedSignature)
}

/**
 * Comparaison en temps constant pour éviter les timing attacks.
 */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let result = 0
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return result === 0
}

/**
 * Extrait l'adhesionId depuis les metadata Stripe de l'événement.
 */
function extractAdhesionId(event: {
  data?: { object?: { metadata?: Record<string, string> } }
}): string | null {
  return event.data?.object?.metadata?.adhesionId ?? null
}
