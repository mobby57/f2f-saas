import { PrismaLibSql } from "@prisma/adapter-libsql"
import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient(): PrismaClient {
  const databaseUrl = process.env.DATABASE_URL || "file:prisma/dev.db"

  // LibSQL/Turso adapter for file:, libsql://, or turso.io URLs
  if (
    databaseUrl.startsWith("file:") ||
    databaseUrl.startsWith("libsql://") ||
    databaseUrl.includes("turso.io")
  ) {
    const adapter = new PrismaLibSql({
      url: databaseUrl,
      authToken: process.env.DATABASE_AUTH_TOKEN,
    })
    return new PrismaClient({ adapter })
  }

  // For PostgreSQL or other providers, Prisma 7 uses prisma.config.ts for URL
  // Just create a plain client — the URL is configured externally
  return new PrismaClient()
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
