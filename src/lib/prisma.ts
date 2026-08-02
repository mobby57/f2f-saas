import { PrismaLibSql } from "@prisma/adapter-libsql"
import { PrismaClient } from "@prisma/client"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient(): PrismaClient {
  const configuredDatabaseUrl = process.env.DATABASE_URL || "file:./prisma/dev.db"
  const databaseUrl = configuredDatabaseUrl === "file:./prisma/dev.db"
    ? pathToFileURL(resolve(process.cwd(), "prisma", "dev.db")).toString()
    : configuredDatabaseUrl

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

  // The connection URL is configured in prisma/schema.prisma for Prisma 6.
  // Just create a plain client — the URL is configured externally
  return new PrismaClient()
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
