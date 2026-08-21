import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { SignJWT, jwtVerify } from "jose"

const authSecret = process.env.AUTH_SECRET

if (!authSecret && process.env.NODE_ENV === "production") {
  throw new Error("AUTH_SECRET must be configured in production")
}

if (!authSecret) {
  throw new Error("AUTH_SECRET environment variable is required. Set it to a random string of at least 32 characters.")
}

const SECRET = new TextEncoder().encode(authSecret)

export interface SessionUser {
  id: string
  name: string
  email: string
  role: "ADMIN" | "MANAGER" | "FIELD" | "CLIENT"
  organizationId: string | null
}

export async function createToken(user: SessionUser): Promise<string> {
  return new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(SECRET)
}

export async function verifyToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET)
    return payload as unknown as SessionUser
  } catch {
    return null
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get("f2f-token")?.value
  if (!token) return null
  return verifyToken(token)
}

export function getSecretKey() {
  return SECRET
}
