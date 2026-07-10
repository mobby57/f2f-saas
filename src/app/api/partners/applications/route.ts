import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { apiHandler, parsePagination, paginatedResponse } from "@/lib/api-handler"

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

// GET — Liste des candidatures (ADMIN only)
export const GET = apiHandler({ roles: ["ADMIN"] }, async (request) => {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status")
  const pagination = parsePagination(request)

  const where: Record<string, unknown> = status ? { status } : {}

  const [applications, total] = await Promise.all([
    prisma.partnerApplication.findMany({
      where: where as any,
      orderBy: { createdAt: "desc" },
      skip: pagination.skip,
      take: pagination.take,
    }),
    prisma.partnerApplication.count({ where: where as any }),
  ])

  return paginatedResponse(applications, total, pagination)
})

// POST — Soumettre une candidature (public)
export const POST = apiHandler({ public: true }, async (request) => {
  const body = await request.json()
  const parsed = applicationSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { zones, ...data } = parsed.data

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
})
