import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const org = await prisma.organization.findUnique({
    where: { id },
    include: {
      users: { select: { id: true, name: true, email: true, role: true } },
      campaigns: { select: { id: true, name: true, status: true } },
      teams: { select: { id: true, name: true } },
      invoices: { select: { id: true, number: true, status: true, totalGross: true } },
    },
  })

  if (!org) {
    return NextResponse.json({ error: "Organisation non trouvée" }, { status: 404 })
  }

  return NextResponse.json(org)
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()

  const org = await prisma.organization.update({
    where: { id },
    data: body,
  })

  return NextResponse.json(org)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  await prisma.organization.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
