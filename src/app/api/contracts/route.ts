import { NextRequest, NextResponse } from "next/server"
import { ContractStatus } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const createContractSchema = z.object({
  clientName: z.string().trim().min(2),
  clientSiret: z.string().transform((value) => value.replace(/\s/g, "")).pipe(z.string().regex(/^\d{14}$/, "SIRET invalide")),
  clientContact: z.string().trim().min(2),
  clientEmail: z.string().email(),
  clientPhone: z.string().trim().min(8),
  reference: z.string().trim().min(3),
  description: z.string().trim().min(20),
  zones: z.array(z.string().trim().min(2)).min(1),
  volumeTarget: z.number().int().positive(),
  monthlyTarget: z.number().int().positive().optional(),
  pricePerAdhesion: z.number().positive().default(260),
  retrocession: z.number().positive().default(230),
  msMargin: z.number().positive().default(30),
  startDate: z.string().transform((s) => new Date(s)),
  endDate: z.string().optional().transform((s) => (s ? new Date(s) : undefined)),
  renewalDate: z.string().optional().transform((s) => (s ? new Date(s) : undefined)),
}).superRefine((contract, context) => {
  if (contract.endDate && contract.endDate <= contract.startDate) {
    context.addIssue({ code: "custom", path: ["endDate"], message: "La date de fin doit être postérieure à la date de début." })
  }
  if (Math.abs(contract.pricePerAdhesion - contract.retrocession - contract.msMargin) > 0.01) {
    context.addIssue({ code: "custom", path: ["msMargin"], message: "Le prix doit correspondre à la rétrocession plus la marge MS Conseil." })
  }
})

// GET /api/contracts — Liste tous les contrats (ADMIN only)
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status")

  const where = status && Object.values(ContractStatus).includes(status as ContractStatus)
    ? { status: status as ContractStatus }
    : {}

  const contracts = await prisma.contract.findMany({
    where,
    include: {
      assignments: {
        include: {
          organization: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  // Enrichir avec les stats
  const enriched = contracts.map((c) => ({
    ...c,
    totalAssigned: c.assignments.reduce((sum, a) => sum + a.volumeAssigned, 0),
    totalRealized: c.assignments.reduce((sum, a) => sum + a.volumeRealized, 0),
    assignmentCount: c.assignments.length,
    progress: c.volumeTarget > 0
      ? Math.round(
          (c.assignments.reduce((sum, a) => sum + a.volumeRealized, 0) / c.volumeTarget) * 100
        )
      : 0,
  }))

  return NextResponse.json(enriched)
}

// POST /api/contracts — Créer un contrat
export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const body = await request.json()
  const parsed = createContractSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { zones, ...data } = parsed.data

  const contract = await prisma.contract.create({
    data: {
      ...data,
      zones: zones ? JSON.stringify(zones) : null,
    },
  })

  return NextResponse.json(contract, { status: 201 })
}
