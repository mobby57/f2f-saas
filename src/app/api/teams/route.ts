import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createTeamSchema, validate } from "@/lib/validations"
import { apiHandler, parsePagination, paginatedResponse } from "@/lib/api-handler"
import { getTenantContext, tenantWhere } from "@/lib/tenant"

export const GET = apiHandler({}, async (request) => {
  const ctx = await getTenantContext()
  const where = ctx ? tenantWhere(ctx) : {}
  const pagination = parsePagination(request)

  const [teams, total] = await Promise.all([
    prisma.team.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        members: { select: { id: true, name: true, email: true, role: true } },
        _count: { select: { missions: true, members: true } },
      },
      skip: pagination.skip,
      take: pagination.take,
    }),
    prisma.team.count({ where }),
  ])

  return paginatedResponse(teams, total, pagination)
})

export const POST = apiHandler(
  { roles: ["ADMIN", "MANAGER"] },
  async (request) => {
    const body = await request.json()
    const validation = validate(createTeamSchema, body)

    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 })
    }

    const { name, organizationId, capacity, memberIds } = validation.data

    // Validate member count against capacity
    if (memberIds && memberIds.length > capacity) {
      return NextResponse.json(
        { error: `Nombre de membres (${memberIds.length}) dépasse la capacité (${capacity})` },
        { status: 400 }
      )
    }

    const team = await prisma.team.create({
      data: {
        name,
        organizationId,
        capacity,
        members: memberIds && memberIds.length > 0
          ? { connect: memberIds.map((id: string) => ({ id })) }
          : undefined,
      },
      include: {
        members: { select: { id: true, name: true, email: true, role: true } },
        _count: { select: { missions: true, members: true } },
      },
    })

    return NextResponse.json(team, { status: 201 })
  }
)
