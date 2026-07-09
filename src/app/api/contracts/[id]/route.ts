import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const updateContractSchema = z.object({
  clientName: z.string().min(2).optional(),
  clientContact: z.string().optional(),
  clientEmail: z.string().email().optional(),
  clientPhone: z.string().optional(),
  description: z.string().optional(),
  zones: z.array(z.string()).optional(),
  volumeTarget: z.number().int().positive().optional(),
  monthlyTarget: z.number().int().positive().optional(),
  pricePerAdhesion: z.number().positive().optional(),
  retrocession: z.number().positive().optional(),
  msMargin: z.number().positive().optional(),
  endDate: z.string().optional().transform((s) => (s ? new Date(s) : undefined)),
  renewalDate: z.string().optional().transform((s) => (s ? new Date(s) : undefined)),
  status: z.enum(["DRAFT", "PROPOSED", "SIGNED", "IN_PROGRESS", "COMPLETED", "TERMINATED", "RENEWED"]).optional(),
  terminationReason: z.string().optional(),
})

// GET /api/contracts/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { id } = await params

  const contract = await prisma.contract.findUnique({
    where: { id },
    include: {
      assignments: {
        include: {
          organization: { select: { id: true, name: true, email: true } },
        },
      },
    },
  })

  if (!contract) {
    return NextResponse.json({ error: "Contrat introuvable" }, { status: 404 })
  }

  return NextResponse.json(contract)
}

// PATCH /api/contracts/[id]
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { id } = await params
  const body = await request.json()
  const parsed = updateContractSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { zones, status, ...data } = parsed.data

  const updateData: any = { ...data }
  if (zones) updateData.zones = JSON.stringify(zones)
  if (status) {
    updateData.status = status
    if (status === "SIGNED") updateData.signedAt = new Date()
    if (status === "TERMINATED") updateData.terminatedAt = new Date()
  }

  const contract = await prisma.contract.update({
    where: { id },
    data: updateData,
  })

  // Notifier les PME si le contrat passe à SIGNED (nouveau contrat dispo)
  // + déclencher l'attribution automatique
  if (status === "SIGNED") {
    try {
      const { NetworkNotifications } = await import("@/lib/notifications.service")
      let contractZones: string[] = []
      try { contractZones = contract.zones ? JSON.parse(contract.zones) : [] } catch {}
      await NetworkNotifications.contractAvailable({
        id: contract.id,
        reference: contract.reference,
        clientName: contract.clientName,
        volumeTarget: contract.volumeTarget,
        zones: contractZones,
      })
    } catch {
      // Notification non bloquante
    }

    // Attribution automatique (mode auto)
    try {
      const { autoAssignContract } = await import("@/lib/auto-assignment.service")
      await autoAssignContract(contract.id, "auto")
    } catch {
      // Non bloquant : l'admin peut attribuer manuellement
    }
  }

  return NextResponse.json(contract)
}

// DELETE /api/contracts/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { id } = await params

  const contract = await prisma.contract.findUnique({ where: { id } })
  if (!contract) {
    return NextResponse.json({ error: "Contrat introuvable" }, { status: 404 })
  }

  if (contract.status !== "DRAFT") {
    return NextResponse.json(
      { error: "Seuls les contrats en brouillon peuvent être supprimés" },
      { status: 400 }
    )
  }

  await prisma.contract.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
