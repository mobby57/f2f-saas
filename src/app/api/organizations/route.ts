import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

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
  const { name, siret, email, phone, address } = body

  if (!name) {
    return NextResponse.json({ error: "Nom requis" }, { status: 400 })
  }

  const org = await prisma.organization.create({
    data: { name, siret, email, phone, address },
  })

  return NextResponse.json(org, { status: 201 })
}
