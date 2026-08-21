import { NextResponse } from "next/server"
import { hash } from "bcryptjs"
import { z } from "zod"
import { jwtVerify } from "jose"
import { prisma } from "@/lib/prisma"
import { apiHandler } from "@/lib/api-handler"
import { audit } from "@/lib/audit"
import { logger } from "@/lib/logger"
import { checkRateLimit, getClientId } from "@/lib/rateLimit"

const authSecret = process.env.AUTH_SECRET
if (!authSecret) {
  throw new Error("AUTH_SECRET environment variable is required")
}
const RESET_SECRET = new TextEncoder().encode(authSecret + "-reset")

const schema = z.object({
  token: z.string().min(10, "Token requis"),
  password: z.string().min(8, "Mot de passe trop court (minimum 8 caractères)"),
  confirmPassword: z.string().min(8),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"],
})

/**
 * POST /api/auth/reset-password
 * Valide le token JWT et met à jour le mot de passe.
 * Token is single-use: rejected if password was changed after token issuance.
 */
export const POST = apiHandler({ public: true }, async (request) => {
  // Rate limiting
  const clientId = getClientId(request)
  const rl = checkRateLimit(`reset-pwd:${clientId}`, { limit: 5, windowSeconds: 300 })
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessayez dans quelques minutes." },
      { status: 429 }
    )
  }

  const body = await request.json()
  const validation = schema.safeParse(body)

  if (!validation.success) {
    const messages = validation.error.issues.map((i) => i.message).join(", ")
    return NextResponse.json({ error: messages }, { status: 400 })
  }

  const { token, password } = validation.data

  // Verify reset token
  let payload: { userId?: string; purpose?: string; iat?: number }
  try {
    const result = await jwtVerify(token, RESET_SECRET)
    payload = result.payload as { userId?: string; purpose?: string; iat?: number }
  } catch {
    return NextResponse.json(
      { error: "Lien expiré ou invalide. Veuillez refaire une demande." },
      { status: 401 }
    )
  }

  if (payload.purpose !== "password-reset" || !payload.userId) {
    return NextResponse.json(
      { error: "Token invalide" },
      { status: 401 }
    )
  }

  // Verify user exists
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, email: true, updatedAt: true },
  })

  if (!user) {
    return NextResponse.json(
      { error: "Lien expiré ou invalide. Veuillez refaire une demande." },
      { status: 401 }
    )
  }

  // Single-use token: reject if password was already changed after token issuance
  // The `iat` claim is the token issued-at time (seconds since epoch)
  if (payload.iat) {
    const tokenIssuedAt = new Date(payload.iat * 1000)
    if (user.updatedAt > tokenIssuedAt) {
      return NextResponse.json(
        { error: "Ce lien a déjà été utilisé. Veuillez refaire une demande si nécessaire." },
        { status: 401 }
      )
    }
  }

  // Hash new password and update
  const passwordHash = await hash(password, 12)
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  })

  // Audit
  await audit(
    { userId: user.id, ipAddress: request.headers.get("x-forwarded-for") || "unknown" },
    {
      action: "user.password_reset",
      resource: "user",
      resourceId: user.id,
      details: { method: "email_token" },
    }
  )

  logger.info({ userId: user.id }, "Password reset successful")

  return NextResponse.json({
    message: "Mot de passe mis à jour avec succès. Vous pouvez maintenant vous connecter.",
  })
})
