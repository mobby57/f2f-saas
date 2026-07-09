import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const assignSchema = z.object({
  organizationId: z.string(),
  volumeAssigned: z.number().int().positive(),
  zonesAssigned: z.array(z.string()).optional(),
  startDate: z.string().optional().transform((s) => (s ? new Date(s) : undefined)),
  endDate: z.string().optional().transform((s) => (s ? new Date(s) : undefined)),
  notes: z.string().optional(),
})

// POST /api/contracts/[id]/assign — Attribuer un contrat à un partenaire
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { id } = await params
  const body = await request.json()
  const parsed = assignSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  // Vérifier que le contrat existe et est actif
  const contract = await prisma.contract.findUnique({ where: { id } })
  if (!contract) {
    return NextResponse.json({ error: "Contrat introuvable" }, { status: 404 })
  }

  if (!["SIGNED", "IN_PROGRESS"].includes(contract.status)) {
    return NextResponse.json(
      { error: "Le contrat doit être signé pour attribuer des missions" },
      { status: 400 }
    )
  }

  // Vérifier que le partenaire existe
  const org = await prisma.organization.findUnique({
    where: { id: parsed.data.organizationId },
  })
  if (!org) {
    return NextResponse.json({ error: "Partenaire introuvable" }, { status: 404 })
  }

  // Vérifier qu'on ne dépasse pas le volume total
  const existingAssignments = await prisma.contractAssignment.findMany({
    where: { contractId: id },
  })
  const totalAssigned = existingAssignments.reduce((sum, a) => sum + a.volumeAssigned, 0)

  if (totalAssigned + parsed.data.volumeAssigned > contract.volumeTarget) {
    return NextResponse.json(
      {
        error: `Volume dépassé. Cible : ${contract.volumeTarget}, déjà attribué : ${totalAssigned}, demandé : ${parsed.data.volumeAssigned}`,
      },
      { status: 400 }
    )
  }

  const { zonesAssigned, ...data } = parsed.data

  const assignment = await prisma.contractAssignment.create({
    data: {
      contractId: id,
      ...data,
      zonesAssigned: zonesAssigned ? JSON.stringify(zonesAssigned) : null,
    },
    include: {
      organization: { select: { id: true, name: true } },
    },
  })

  // Créer automatiquement une campagne dans l'espace du partenaire
  const campaign = await prisma.campaign.create({
    data: {
      name: `${contract.clientName} — ${contract.reference}`,
      client: contract.clientName,
      budget: parsed.data.volumeAssigned * contract.pricePerAdhesion,
      startDate: parsed.data.startDate || contract.startDate,
      endDate: parsed.data.endDate || contract.endDate || undefined,
      status: "ACTIVE",
      organizationId: parsed.data.organizationId,
      contractId: contract.id,
      assignmentId: assignment.id,
    },
  })

  // Passer le contrat en IN_PROGRESS si c'était SIGNED
  if (contract.status === "SIGNED") {
    await prisma.contract.update({
      where: { id },
      data: { status: "IN_PROGRESS" },
    })
  }

  // Notifier le partenaire
  try {
    const { NetworkNotifications } = await import("@/lib/notifications.service")
    const assignedZones = zonesAssigned || []
    await NetworkNotifications.contractAssigned({
      organizationId: parsed.data.organizationId,
      contractReference: contract.reference,
      clientName: contract.clientName,
      volumeAssigned: parsed.data.volumeAssigned,
      zones: assignedZones,
    })
  } catch {
    // Notification non bloquante
  }

  return NextResponse.json(assignment, { status: 201 })
}

// GET /api/contracts/[id]/assign — Liste des attributions
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { id } = await params

  const assignments = await prisma.contractAssignment.findMany({
    where: { contractId: id },
    include: {
      organization: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(assignments)
}
