import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createOrganizationSchema, validate } from "@/lib/validations"
import { getSession } from "@/lib/auth"

export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  // ADMIN sees all, others see only their org
  const where = session.role === "ADMIN"
    ? {}
    : session.organizationId
      ? { id: session.organizationId }
      : {}

  const organizations = await prisma.organization.findMany({
    where,
    include: {
      _count: {
        select: { users: true, campaigns: true },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(organizations)
}

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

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
