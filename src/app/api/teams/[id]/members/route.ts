import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { z } from "zod"
import { checkTeamCapacity } from "@/lib/automation.service"

const addMemberSchema = z.object({
  userId: z.string().min(1, "userId requis"),
})

const removeMemberSchema = z.object({
  userId: z.string().min(1, "userId requis"),
})

// POST — Add a member to the team (capacity enforced)
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  if (session.role !== "ADMIN" && session.role !== "MANAGER") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  const { id: teamId } = await params
  const body = await req.json()

  const parsed = addMemberSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues.map((i) => i.message).join(", ") },
      { status: 400 }
    )
  }

  const { userId } = parsed.data

  // Verify team exists and check capacity
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    include: { _count: { select: { members: true } } },
  })

  if (!team) {
    return NextResponse.json({ error: "Équipe introuvable" }, { status: 404 })
  }

  // Tenant isolation
  if (session.role !== "ADMIN" && team.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  if (team._count.members >= team.capacity) {
    return NextResponse.json(
      { error: `Équipe complète — capacité maximale atteinte (${team.capacity} membres)` },
      { status: 409 }
    )
  }

  // Verify user exists
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) {
    return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 })
  }

  // Assign user to team
  const updated = await prisma.user.update({
    where: { id: userId },
    data: { teamId },
    select: { id: true, name: true, email: true, role: true, teamId: true },
  })

  // Check capacity thresholds and emit events
  await checkTeamCapacity(teamId)

  return NextResponse.json(updated, { status: 201 })
}

// DELETE — Remove a member from the team
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  if (session.role !== "ADMIN" && session.role !== "MANAGER") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  const { id: teamId } = await params
  const body = await req.json()

  const parsed = removeMemberSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues.map((i) => i.message).join(", ") },
      { status: 400 }
    )
  }

  const { userId } = parsed.data

  // Verify team exists and tenant isolation
  const team = await prisma.team.findUnique({ where: { id: teamId } })
  if (!team) {
    return NextResponse.json({ error: "Équipe introuvable" }, { status: 404 })
  }
  if (session.role !== "ADMIN" && team.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  // Verify user belongs to this team
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user || user.teamId !== teamId) {
    return NextResponse.json(
      { error: "Cet utilisateur n'appartient pas à cette équipe" },
      { status: 400 }
    )
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { teamId: null },
    select: { id: true, name: true, email: true, role: true, teamId: true },
  })

  return NextResponse.json(updated)
}
