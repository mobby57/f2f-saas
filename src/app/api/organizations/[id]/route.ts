import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const { id } = await params

  // Tenant isolation: non-admin can only access their own org
  if (session.role !== "ADMIN" && session.organizationId !== id) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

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
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const { id } = await params

  // Only ADMIN can modify organizations
  if (session.role !== "ADMIN") {
    return NextResponse.json({ error: "Accès refusé — admin uniquement" }, { status: 403 })
  }

  const existing = await prisma.organization.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: "Organisation non trouvée" }, { status: 404 })
  }

  const body = await request.json()

  const org = await prisma.organization.update({
    where: { id },
    data: body,
  })

  return NextResponse.json(org)
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  // Only ADMIN can delete organizations
  if (session.role !== "ADMIN") {
    return NextResponse.json({ error: "Accès refusé — admin uniquement" }, { status: 403 })
  }

  const { id } = await params

  const existing = await prisma.organization.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: "Organisation non trouvée" }, { status: 404 })
  }

  await prisma.organization.delete({ where: { id } })
  return NextResponse.json({ ok: true, message: "Organisation supprimée" })
}
