import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { sendEmail } from "@/lib/email"
import { apiHandler } from "@/lib/api-handler"
import { logger } from "@/lib/logger"
import { SignJWT } from "jose"
import { checkRateLimit, getClientId } from "@/lib/rateLimit"

const schema = z.object({
  email: z.string().email("Email invalide"),
})

const RESET_SECRET = new TextEncoder().encode(
  (process.env.AUTH_SECRET || "test-auth-secret-that-is-at-least-32-characters") + "-reset"
)

/**
 * POST /api/auth/forgot-password
 * Envoie un email avec un lien de réinitialisation (token JWT 1h).
 * Ne révèle JAMAIS si l'email existe ou non (sécurité).
 */
export const POST = apiHandler({ public: true }, async (request) => {
  // Rate limiting — prevent email bombing (3 per hour per IP)
  const clientId = getClientId(request)
  const rl = checkRateLimit(`forgot:${clientId}`, { limit: 3, windowSeconds: 3600 })
  if (!rl.allowed) {
    return NextResponse.json(
      { message: "Si un compte existe avec cet email, un lien de réinitialisation a été envoyé." },
    )
  }

  const body = await request.json()
  const validation = schema.safeParse(body)

  if (!validation.success) {
    return NextResponse.json({ error: "Email invalide" }, { status: 400 })
  }

  const { email } = validation.data

  // Always respond 200 to prevent email enumeration
  const successResponse = NextResponse.json({
    message: "Si un compte existe avec cet email, un lien de réinitialisation a été envoyé.",
  })

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, name: true },
  })

  if (!user) {
    // Don't reveal that the user doesn't exist
    logger.info({ email }, "Password reset requested for non-existent email")
    return successResponse
  }

  // Generate a reset token (JWT, 1h expiry)
  const resetToken = await new SignJWT({ userId: user.id, purpose: "password-reset" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(RESET_SECRET)

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  const resetUrl = `${appUrl}/reset-password?token=${resetToken}`

  try {
    await sendEmail({
      to: user.email,
      subject: "Réinitialisation de votre mot de passe — F2F Manager",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #1a1a2e;">Réinitialisation du mot de passe</h1>
          <p>Bonjour ${user.name},</p>
          <p>Vous avez demandé à réinitialiser votre mot de passe.</p>
          <p>Cliquez sur le bouton ci-dessous (lien valide 1 heure) :</p>
          <a href="${resetUrl}"
             style="display: inline-block; padding: 12px 24px; background: #2563eb; color: white; border-radius: 8px; text-decoration: none; margin: 16px 0;">
            Réinitialiser mon mot de passe
          </a>
          <p style="color: #666; font-size: 13px; margin-top: 24px;">
            Si vous n'avez pas fait cette demande, ignorez cet email. Votre mot de passe ne changera pas.
          </p>
          <p style="color: #999; font-size: 11px;">
            Ce lien expire dans 1 heure. Si vous avez besoin d'un nouveau lien, refaites la demande.
          </p>
        </div>
      `,
      text: `Bonjour ${user.name}, réinitialisez votre mot de passe ici : ${resetUrl} (valide 1h)`,
    })
  } catch (err) {
    logger.error({ userId: user.id, error: err }, "Failed to send reset email")
  }

  logger.info({ userId: user.id }, "Password reset email sent")

  return successResponse
})
