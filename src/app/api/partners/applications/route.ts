import { NextResponse } from "next/server"
import { ApplicationStatus, Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { apiHandler, parsePagination, paginatedResponse } from "@/lib/api-handler"

const applicationSchema = z.object({
  companyName: z.string().trim().min(2).max(120),
  siret: z.string().transform((value) => value.replace(/\s/g, "")).pipe(
    z.string().regex(/^\d{14}$/, "SIRET invalide")
  ),
  legalForm: z.enum(["SAS", "SASU", "SARL", "EURL", "SA", "EI", "Association", "Autre"]),
  address: z.string().trim().min(5).max(250),
  website: z.string().url().optional(),
  contactName: z.string().trim().min(2).max(120),
  contactEmail: z.string().email(),
  contactPhone: z.string().trim().min(8).max(30),
  experience: z.string().trim().min(40).max(2000),
  teamSize: z.number().int().min(1).max(1000),
  zones: z.array(z.string().trim().min(2).max(80)).min(1).max(20),
  motivation: z.string().trim().min(40).max(2000),
  kbisUrl: z.string().url().optional(),
  insuranceUrl: z.string().url().optional(),
  referencesUrl: z.string().url().optional(),
}).strict()

// GET — Liste des candidatures (ADMIN only)
export const GET = apiHandler({ roles: ["ADMIN"] }, async (request) => {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status")
  const pagination = parsePagination(request)

  const where: Prisma.PartnerApplicationWhereInput =
    status && Object.values(ApplicationStatus).includes(status as ApplicationStatus)
      ? { status: status as ApplicationStatus }
      : {}

  const [applications, total] = await Promise.all([
    prisma.partnerApplication.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: pagination.skip,
      take: pagination.take,
    }),
    prisma.partnerApplication.count({ where }),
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
