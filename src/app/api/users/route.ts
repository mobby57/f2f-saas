import { NextResponse } from "next/server"
import { hash } from "bcryptjs"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { apiHandler, parsePagination, paginatedResponse } from "@/lib/api-handler"
import { audit, auditFromRequest, AuditActions } from "@/lib/audit"
import { sendEmail } from "@/lib/email"
import { logger } from "@/lib/logger"
import { createToken, SessionUser } from "@/lib/auth"

// ─── SCHEMAS ────────────────────────────────────────────────────────────────

const inviteUserSchema = z.object({
  email: z.string().email("Email invalide"),
  name: z.string().min(2, "Nom requis (min 2 caractères)"),
  role: z.enum(["ADMIN", "MANAGER", "FIELD", "CLIENT"]),
  organizationId: z.string().min(1, "Organisation requise").optional(),
  teamId: z.string().optional(),
})

// ─── GET /api/users — Liste des utilisateurs (ADMIN, MANAGER) ───────────────

export const GET = apiHandler(
  { roles: ["ADMIN", "MANAGER"] },
  async (request, { session }) => {
    const pagination = parsePagination(request)
    const { searchParams } = new URL(request.url)

    const role = searchParams.get("role")
    const teamId = searchParams.get("teamId")
    const search = searchParams.get("search")
    const status = searchParams.get("status") // "active" | "disabled"

    const where: Record<string, unknown> = {}

    // Tenant isolation — MANAGER sees only their org
    if (session.role === "MANAGER") {
      where.organizationId = session.organizationId
    }

    // Filters
    if (role) where.role = role
    if (teamId) where.teamId = teamId
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
      ]
    }
    if (status === "disabled") {
      where.disabledAt = { not: null }
    } else if (status === "active") {
      where.disabledAt = null
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          organizationId: true,
          teamId: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: "desc" },
        skip: pagination.skip,
        take: pagination.take,
      }),
      prisma.user.count({ where }),
    ])

    return paginatedResponse(users, total, pagination)
  }
)

// ─── POST /api/users — Inviter un utilisateur ───────────────────────────────

export const POST = apiHandler(
  { roles: ["ADMIN", "MANAGER"] },
  async (request, { session }) => {
    const body = await request.json()
    const validation = inviteUserSchema.safeParse(body)

    if (!validation.success) {
      const messages = validation.error.issues.map((i) => i.message).join(", ")
      return NextResponse.json({ error: messages }, { status: 400 })
    }

    const { email, name, role, organizationId, teamId } = validation.data

    // MANAGER can only invite FIELD users in their own org
    if (session.role === "MANAGER") {
      if (role !== "FIELD") {
        return NextResponse.json(
          { error: "Un MANAGER ne peut inviter que des recruteurs (FIELD)" },
          { status: 403 }
        )
      }
      if (organizationId && organizationId !== session.organizationId) {
        return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
      }
    }

    // Check duplicate
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json(
        { error: "Un utilisateur avec cet email existe déjà" },
        { status: 409 }
      )
    }

    // Generate a temporary password (user will reset on first login)
    const tempPassword = generateTempPassword()
    const passwordHash = await hash(tempPassword, 12)

    const effectiveOrgId = organizationId || session.organizationId

    const user = await prisma.user.create({
      data: {
        email,
        name,
        role,
        passwordHash,
        organizationId: effectiveOrgId,
        teamId: teamId || null,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        organizationId: true,
        teamId: true,
        createdAt: true,
      },
    })

    // Send invitation email
    try {
      await sendEmail({
        to: email,
        ...invitationEmail(name, email, tempPassword),
      })
    } catch (err) {
      logger.error({ userId: user.id, error: err }, "Failed to send invitation email")
    }

    // Audit
    const ctx = auditFromRequest(request, session)
    await audit(ctx, {
      action: "user.invite",
      resource: "user",
      resourceId: user.id,
      details: { invitedEmail: email, role, organizationId: effectiveOrgId },
    })

    logger.info({ userId: user.id, invitedBy: session.id }, "User invited")

    return NextResponse.json(user, { status: 201 })
  }
)

// ─── HELPERS ────────────────────────────────────────────────────────────────

function generateTempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#"
  let password = ""
  const array = new Uint8Array(12)
  crypto.getRandomValues(array)
  for (let i = 0; i < 12; i++) {
    password += chars[array[i] % chars.length]
  }
  return password
}

function invitationEmail(name: string, email: string, tempPassword: string) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  return {
    subject: "Invitation — F2F Manager",
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #1a1a2e;">Bienvenue sur F2F Manager, ${name} 👋</h1>
        <p>Vous avez été invité(e) à rejoindre la plateforme F2F Manager.</p>
        <p>Vos identifiants temporaires :</p>
        <table style="border-collapse:collapse; margin: 16px 0;">
          <tr><td style="padding:4px 12px; font-weight:bold;">Email</td><td style="padding:4px 12px;">${email}</td></tr>
          <tr><td style="padding:4px 12px; font-weight:bold;">Mot de passe</td><td style="padding:4px 12px; font-family:monospace; background:#f3f4f6; border-radius:4px;">${tempPassword}</td></tr>
        </table>
        <p><strong>⚠️ Changez votre mot de passe dès votre première connexion.</strong></p>
        <a href="${appUrl}/login"
           style="display: inline-block; padding: 12px 24px; background: #2563eb; color: white; border-radius: 8px; text-decoration: none; margin-top: 16px;">
          Se connecter
        </a>
        <p style="color: #666; margin-top: 24px; font-size: 12px;">
          Si vous n'avez pas demandé cet accès, ignorez cet email.
        </p>
      </div>
    `,
    text: `Bienvenue ${name} ! Connectez-vous sur ${appUrl}/login avec : ${email} / ${tempPassword}. Changez votre mot de passe dès votre première connexion.`,
  }
}
