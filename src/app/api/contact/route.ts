import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const contactSchema = z.object({
  organizationName: z.string().min(2),
  contactName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  annualDonors: z.string().optional(),
  currentProvider: z.string().optional(),
  message: z.string().optional(),
})

/**
 * POST /api/contact — Recevoir une demande de contact ONG
 * 
 * Public (pas d'auth requise).
 * Stocke la demande dans AuditLog pour traitement par l'admin.
 */
export async function POST(request: NextRequest) {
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
