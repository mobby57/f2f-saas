import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createOrganizationSchema, validate } from "@/lib/validations"
import { apiHandler, parsePagination, paginatedResponse } from "@/lib/api-handler"

export const GET = apiHandler({}, async (request, { session }) => {
  const pagination = parsePagination(request)

  // ADMIN sees all, others see only their org
  const where = session.role === "ADMIN"
    ? {}
    : session.organizationId
      ? { id: session.organizationId }
      : {}

  const [organizations, total] = await Promise.all([
    prisma.organization.findMany({
      where,
      include: {
        _count: { select: { users: true, campaigns: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: pagination.skip,
      take: pagination.take,
    }),
    prisma.organization.count({ where }),
  ])

  return paginatedResponse(organizations, total, pagination)
})

export const POST = apiHandler(
  { roles: ["ADMIN"] },
  async (request) => {
    const body = await request.json()

    const validation = validate(createOrganizationSchema, body)
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 })
    }

    const org = await prisma.organization.create({
      data: validation.data,
    })

    return NextResponse.json(org, { status: 201 })
  }
)
