import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const createContractSchema = z.object({
  clientName: z.string().min(2),
  clientSiret: z.string().optional(),
  clientContact: z.string().optional(),
  clientEmail: z.string().email().optional(),
  clientPhone: z.string().optional(),
  reference: z.string().min(3),
  description: z.string().optional(),
  zones: z.array(z.string()).optional(),
  volumeTarget: z.number().int().positive(),
  monthlyTarget: z.number().int().positive().optional(),
  pricePerAdhesion: z.number().positive().default(260),
  retrocession: z.number().positive().default(230),
  msMargin: z.number().positive().default(30),
  startDate: z.string().transform((s) => new Date(s)),
  endDate: z.string().optional().transform((s) => (s ? new Date(s) : undefined)),
  renewalDate: z.string().optional().transform((s) => (s ? new Date(s) : undefined)),
})

// GET /api/contracts — Liste tous les contrats (ADMIN only)
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status")

  const where = status ? { status: status as any } : {}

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
