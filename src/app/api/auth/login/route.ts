import { NextRequest, NextResponse } from "next/server"
import { createToken, SessionUser } from "@/lib/auth"

// MVP credentials — replace with DB lookup later
const USERS: Record<string, { password: string; user: SessionUser }> = {
  "admin@f2f.com": {
    password: "admin",
    user: { id: "1", name: "Admin", email: "admin@f2f.com", role: "ADMIN" },
  },
  "manager@f2f.com": {
    password: "manager",
    user: {
      id: "2",
      name: "Manager IDF",
      email: "manager@f2f.com",
      role: "MANAGER",
    },
  },
  "field@f2f.com": {
    password: "field",
    user: {
      id: "3",
      name: "Recruiter 1",
      email: "field@f2f.com",
      role: "FIELD",
    },
  },
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { email, password } = body

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email et mot de passe requis" },
      { status: 400 }
    )
  }

  const entry = USERS[email]
  if (!entry || entry.password !== password) {
    return NextResponse.json(
      { error: "Identifiants invalides" },
      { status: 401 }
    )
  }

  const token = await createToken(entry.user)

  const response = NextResponse.json({ user: entry.user })
  response.cookies.set("f2f-token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 8, // 8h
    path: "/",
  })

  return response
}
