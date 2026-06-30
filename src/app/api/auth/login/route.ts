import { NextRequest, NextResponse } from "next/server"
import { compare } from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { createToken, SessionUser } from "@/lib/auth"
import { loginSchema, validate } from "@/lib/validations"
import { checkRateLimit, RATE_LIMITS, getClientId } from "@/lib/rateLimit"

export async function POST(request: NextRequest) {
  // Rate limiting — protect against brute force
  const clientId = getClientId(request)
  const rl = checkRateLimit(`auth:${clientId}`, RATE_LIMITS.auth)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessayez dans 1 minute." },
      { status: 429, headers: { "Retry-After": "60" } }
    )
  }

  const body = await request.json()

  // Validate input
  const validation = validate(loginSchema, body)
  if (!validation.success) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  const { email, password } = validation.data

  // Find user in DB
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      passwordHash: true,
      organizationId: true,
    },
  })

  if (!user) {
    return NextResponse.json({ error: "Identifiants invalides" }, { status: 401 })
  }

  // Verify password
  if (!user.passwordHash) {
    // Legacy user without password — allow dev fallback
    if (process.env.NODE_ENV === "development" && password === "admin") {
      // OK in dev only
    } else {
      return NextResponse.json(
        { error: "Compte non activé. Contactez un administrateur." },
        { status: 401 }
      )
    }
  } else {
    const valid = await compare(password, user.passwordHash)
    if (!valid) {
      return NextResponse.json({ error: "Identifiants invalides" }, { status: 401 })
    }
  }

  // Create session
  const sessionUser: SessionUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as SessionUser["role"],
    organizationId: user.organizationId,
  }

  const token = await createToken(sessionUser)

  const response = NextResponse.json({ user: sessionUser })
  response.cookies.set("f2f-token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 8,
    path: "/",
  })

  return response
}
