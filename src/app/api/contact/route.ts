import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { checkRateLimit, getClientId } from "@/lib/rateLimit"

const contactSchema = z.object({
  organizationName: z.string().min(2).max(200),
  contactName: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().max(30).optional(),
  annualDonors: z.string().max(50).optional(),
  currentProvider: z.string().max(200).optional(),
  message: z.string().max(2000).optional(),
})

/**
 * POST /api/contact — Recevoir une demande de contact ONG
 * 
 * Public (pas d'auth requise). Rate-limited à 5 req/min par IP.
 * Stocke la demande dans AuditLog pour traitement par l'admin.
 */
export async function POST(request: NextRequest) {
  // Rate limiting — prevent spam/abuse
  const clientId = getClientId(request)
  const rl = checkRateLimit(`contact:${clientId}`, { limit: 5, windowSeconds: 300 })
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de demandes. Réessayez dans quelques minutes." },
      { status: 429, headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
    )
  }
  const body = await request.json()
  const parsed = contactSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const data = parsed.data

  // Stocker dans AuditLog comme lead
  await prisma.auditLog.create({
    data: {
      action: "contact.ong_lead",
      resource: "lead",
      details: JSON.stringify({
        ...data,
        source: "website",
        createdAt: new Date().toISOString(),
      }),
      status: "SUCCESS",
    },
  })

  // Notifier l'admin
  try {
    const { sendNotification } = await import("@/lib/notifications.service")
    await sendNotification({
      type: "NETWORK_ANNOUNCEMENT",
      priority: "HIGH",
      title: `🏛️ Nouvelle demande ONG : ${data.organizationName}`,
      message: `${data.contactName} (${data.email}) souhaite une présentation. Volume : ${data.annualDonors || "non précisé"}.`,
      target: { type: "admin" },
      metadata: data,
      actionUrl: "/dashboard/orchestrator",
      actionLabel: "Traiter le lead",
    })
  } catch {
    // Non bloquant
  }

  return NextResponse.json({ success: true, message: "Demande enregistrée" }, { status: 201 })
}
