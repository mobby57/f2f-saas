import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { apiHandler } from "@/lib/api-handler"
import { checkTeamCapacity } from "@/lib/automation.service"

const addMemberSchema = z.object({
  userId: z.string().min(1, "userId requis"),
})

const removeMemberSchema = z.object({
  userId: z.string().min(1, "userId requis"),
})

export const POST = apiHandler(
  { roles: ["ADMIN", "MANAGER"] },
  async (request, { session, params }) => {
    const { id: teamId } = params
    const body = await request.json()

    const parsed = addMemberSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      )
    }

    const { userId } = parsed.data

    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: { _count: { select: { members: true } } },
    })

    if (!team) {
      return NextResponse.json({ error: "Équipe introuvable" }, { status: 404 })
    }

    if (session.role !== "ADMIN" && team.organizationId !== session.organizationId) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }

    if (team._count.members >= team.capacity) {
      return NextResponse.json(
        { error: `Équipe complète — capacité maximale atteinte (${team.capacity} membres)` },
        { status: 409 }
      )
    }

    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) {
      return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 })
    }
    if (user.organizationId !== team.organizationId) {
      return NextResponse.json(
        { error: "L'utilisateur doit appartenir à l'organisation de l'équipe" },
        { status: 400 }
      )
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { teamId },
      select: { id: true, name: true, email: true, role: true, teamId: true },
    })

    await checkTeamCapacity(teamId)

    return NextResponse.json(updated, { status: 201 })
  }
)

export const DELETE = apiHandler(
  { roles: ["ADMIN", "MANAGER"] },
  async (request, { session, params }) => {
    const { id: teamId } = params
    const body = await request.json()

    const parsed = removeMemberSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      )
    }

    const { userId } = parsed.data

    const team = await prisma.team.findUnique({ where: { id: teamId } })
    if (!team) {
      return NextResponse.json({ error: "Équipe introuvable" }, { status: 404 })
    }
    if (session.role !== "ADMIN" && team.organizationId !== session.organizationId) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }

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
)
