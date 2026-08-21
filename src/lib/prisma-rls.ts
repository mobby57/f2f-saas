import { PrismaClient } from "@prisma/client"

/**
 * Prisma RLS (Row-Level Security) Extension
 *
 * Injects `SET LOCAL app.current_org_id = '<orgId>'` before every query
 * when running on PostgreSQL. This ensures that even if application-level
 * filtering is accidentally omitted, PostgreSQL RLS policies block
 * cross-tenant access at the database layer.
 *
 * How it works:
 * 1. Before each query, executes SET LOCAL (transaction-scoped)
 * 2. For ADMIN users, sets '' (empty string) which bypasses all RLS policies
 * 3. For non-admin users, sets their organizationId
 * 4. On SQLite (development), this is a no-op
 *
 * Usage:
 * ```ts
 * import { createRlsPrisma } from "@/lib/prisma-rls"
 *
 * // In request context:
 * const db = createRlsPrisma(prisma, session.organizationId, session.role === "ADMIN")
 * ```
 */

/**
 * Check if the database is PostgreSQL (RLS is not supported on SQLite)
 */
function isPostgres(): boolean {
  const url = process.env.DATABASE_URL || ""
  return url.startsWith("postgres") || url.startsWith("postgresql")
}

/**
 * Create a Prisma client extended with RLS context injection.
 *
 * @param basePrisma - The base Prisma client instance
 * @param organizationId - The current user's organization ID (from JWT)
 * @param isAdmin - Whether the user is an ADMIN (bypasses RLS)
 * @returns Extended Prisma client with RLS context
 */
export function createRlsPrisma(
  basePrisma: PrismaClient,
  organizationId: string | null,
  isAdmin: boolean
): PrismaClient {
  if (!isPostgres()) {
    // SQLite: RLS not supported, return as-is
    return basePrisma
  }

  const rlsValue = isAdmin ? "" : (organizationId || "")

  return basePrisma.$extends({
    query: {
      $allOperations({ args, query, operation }) {
        // Skip RLS for raw queries and model-level operations that don't filter
        const skipOps = ["$connect", "$disconnect", "$executeRaw", "$queryRaw"]
        if (skipOps.includes(operation)) {
          return query(args)
        }

        // Wrap in transaction that sets the tenant context
        return basePrisma.$transaction(async (tx) => {
          await tx.$executeRawUnsafe(
            `SET LOCAL app.current_org_id = '${rlsValue.replace(/'/g, "''")}'`
          )
          return query(args)
        })
      },
    },
  }) as unknown as PrismaClient
}

/**
 * Helper to set RLS context for raw transactions.
 * Use when you need manual transaction control.
 *
 * @example
 * ```ts
 * await prisma.$transaction(async (tx) => {
 *   await setRlsContext(tx, session.organizationId, session.role === "ADMIN")
 *   // All subsequent queries in this tx are RLS-scoped
 *   const teams = await tx.team.findMany({})
 * })
 * ```
 */
export async function setRlsContext(
  tx: { $executeRawUnsafe: (query: string) => Promise<number> },
  organizationId: string | null,
  isAdmin: boolean
): Promise<void> {
  if (!isPostgres()) return

  const rlsValue = isAdmin ? "" : (organizationId || "")
  await tx.$executeRawUnsafe(
    `SET LOCAL app.current_org_id = '${rlsValue.replace(/'/g, "''")}'`
  )
}
