import { NextResponse } from "next/server"
import { hash } from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { registerSchema, validate } from "@/lib/validations"
import { apiHandler } from "@/lib/api-handler"

export const POST = apiHandler({ public: true }, async (request) => {
  const body = await request.json()

  const validation = validate(registerSchema, body)
  if (!validation.success) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  const { email, password, name, role, organizationId } = validation.data

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return NextResponse.json(
      { error: "Un compte avec cet email existe déjà" },
      { status: 409 }
    )
  }

  const passwordHash = await hash(password, 12)

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name,
      role: role || "FIELD",
      organizationId,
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
