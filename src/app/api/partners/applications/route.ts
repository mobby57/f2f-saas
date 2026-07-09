import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { z } from "zod"

const applicationSchema = z.object({
  companyName: z.string().min(2),
  siret: z.string().optional(),
  legalForm: z.string().optional(),
  address: z.string().optional(),
  website: z.string().url().optional(),
  contactName: z.string().min(2),
  contactEmail: z.string().email(),
  contactPhone: z.string().optional(),
  experience: z.string().optional(),
  teamSize: z.number().int().positive().optional(),
  zones: z.array(z.string()).optional(),
  motivation: z.string().optional(),
})

// GET /api/partners/applications — Liste des candidatures (ADMIN)
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status")

  const where = status ? { status: status as any } : {}

  const applications = await prisma.partnerApplication.findMany({
    where,
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(applications)
}

// POST /api/partners/applications — Soumettre une candidature (public)
export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = applicationSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { zones, ...data } = parsed.data

  // Vérifier doublon email
  const existing = await prisma.partnerApplication.findFirst({
    where: { contactEmail: data.contactEmail, status: { not: "REJECTED" } },
  })

  if (existing) {
    return NextResponse.json(
      { error: "Une candidature est déjà en cours pour cet email" },
      { status: 409 }
    )
  }

  const application = await prisma.partnerApplication.create({
    data: {
      ...data,
      zones: zones ? JSON.stringify(zones) : null,
    },
  })

  return NextResponse.json(application, { status: 201 })
}
