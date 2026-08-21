import { NextResponse } from "next/server"
import { compare } from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { createToken, SessionUser } from "@/lib/auth"
import { loginSchema, validate } from "@/lib/validations"
import { checkRateLimitAsync, checkRateLimit, RATE_LIMITS, getClientId } from "@/lib/rateLimit"
import { audit, auditFromRequest, AuditActions } from "@/lib/audit"
import { logger } from "@/lib/logger"
import { apiHandler } from "@/lib/api-handler"

export const POST = apiHandler({ public: true }, async (request) => {
  // Rate limiting — protect against brute force (per IP)
  const clientId = getClientId(request)
  const rl = await checkRateLimitAsync(`auth:${clientId}`, RATE_LIMITS.auth)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessayez dans 1 minute." },
      { status: 429, headers: { "Retry-After": "60" } }
    )
  }

  const body = await request.json()

  const validation = validate(loginSchema, body)
  if (!validation.success) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  const { email, password } = validation.data

  // Account-level rate limiting (5 failed attempts per 15 min per email)
  const accountRl = checkRateLimit(`auth-account:${email.toLowerCase()}`, { limit: 5, windowSeconds: 900 })
  if (!accountRl.allowed) {
    logger.warn({ email, ip: clientId }, "Account locked out due to too many failed attempts")
    return NextResponse.json(
      { error: "Compte temporairement verrouillé. Réessayez dans 15 minutes." },
      { status: 429, headers: { "Retry-After": String(Math.ceil((accountRl.resetAt - Date.now()) / 1000)) } }
    )
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      passwordHash: true,
      organizationId: true,
      updatedAt: true,
    },
  })

  if (!user) {
    // Timing-safe: perform a dummy bcrypt compare to prevent enumeration via timing
    await compare(password, "$2a$12$000000000000000000000uGByaj7s6cVGEXOcsnPAPBXQlkPaEu6")
    const ctx = auditFromRequest(request, null)
    await audit(ctx, {
      action: AuditActions.LOGIN_FAILED,
      resource: "user",
      details: { reason: "user_not_found" },
      status: "FAILURE",
    })
    logger.warn({ ip: ctx.ipAddress }, "Login failed: user not found")
    return NextResponse.json({ error: "Identifiants invalides" }, { status: 401 })
  }

  // Check if user account is disabled
  if ((user as any).disabledAt) {
    const ctx = auditFromRequest(request, null)
    await audit(
      { ...ctx, userId: user.id },
      {
        action: AuditActions.LOGIN_FAILED,
        resource: "user",
        resourceId: user.id,
        details: { reason: "account_disabled" },
        status: "DENIED",
      }
    )
    logger.warn({ userId: user.id }, "Login failed: account disabled")
    return NextResponse.json({ error: "Compte désactivé. Contactez un administrateur." }, { status: 403 })
  }

  if (!user.passwordHash) {
    if (
      process.env.NODE_ENV === "development" &&
      process.env.DEV_ADMIN_PASSWORD &&
      password === process.env.DEV_ADMIN_PASSWORD
    ) {
      // OK in dev only if DEV_ADMIN_PASSWORD is set
    } else {
      return NextResponse.json(
        { error: "Compte non activé. Contactez un administrateur." },
        { status: 401 }
      )
    }
  } else {
    const valid = await compare(password, user.passwordHash)
    if (!valid) {
      const ctx = auditFromRequest(request, null)
      await audit(
        { ...ctx, userId: user.id },
        {
          action: AuditActions.LOGIN_FAILED,
          resource: "user",
          resourceId: user.id,
          details: { reason: "invalid_password" },
          status: "FAILURE",
        }
      )
      logger.warn({ userId: user.id, ip: ctx.ipAddress }, "Login failed: invalid password")
      return NextResponse.json({ error: "Identifiants invalides" }, { status: 401 })
    }
  }

  const sessionUser: SessionUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as SessionUser["role"],
    organizationId: user.organizationId,
  }

  const token = await createToken(sessionUser)

  const ctx = auditFromRequest(request, sessionUser)
  await audit(ctx, {
    action: AuditActions.LOGIN_SUCCESS,
    resource: "user",
    resourceId: user.id,
  })
  logger.info({ userId: user.id, role: user.role }, "Login successful")

  const response = NextResponse.json({ user: sessionUser })
  response.cookies.set("f2f-token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 8,
    path: "/",
  })

  return response
})
