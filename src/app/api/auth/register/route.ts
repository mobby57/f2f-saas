import { NextResponse } from "next/server"
import { hash } from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { registerSchema, validate } from "@/lib/validations"
import { apiHandler } from "@/lib/api-handler"
import { checkRateLimit, getClientId } from "@/lib/rateLimit"

export const POST = apiHandler({ public: true }, async (request) => {
  // Rate limiting — prevent mass account creation (3 per hour per IP)
  const clientId = getClientId(request)
  const rl = checkRateLimit(`register:${clientId}`, { limit: 3, windowSeconds: 3600 })
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessayez plus tard." },
      { status: 429, headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
    )
  }

  const body = await request.json()

  const validation = validate(registerSchema, body)
  if (!validation.success) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  const { email, password, name } = validation.data

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return NextResponse.json({ error: "Un compte avec cet email existe déjà" }, { status: 409 })
  }

  const passwordHash = await hash(password, 12)

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name,
      role: "FIELD",
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      organizationId: true,
    },
  })

  return NextResponse.json({ user }, { status: 201 })
})
