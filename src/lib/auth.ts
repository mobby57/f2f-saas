import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { SignJWT, jwtVerify } from "jose"

const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "change-me-in-production-use-openssl-rand-base64-32"
)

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
