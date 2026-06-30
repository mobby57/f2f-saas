import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createOrganizationSchema, validate } from "@/lib/validations"

export async function GET() {
  const organizations = await prisma.organization.findMany({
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
