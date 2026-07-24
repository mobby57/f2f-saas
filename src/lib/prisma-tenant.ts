import { prisma } from "./prisma"
import { getSession, SessionUser } from "./auth"

/**
 * Prisma Tenant-Scoped Client Extension
 *
 * Provides a `prismaForTenant()` function that returns a Prisma client
 * where all queries on tenant-aware models are automatically filtered
 * by the current user's organizationId.
 *
 * This is a **defense-in-depth** layer. Routes should still perform
 * explicit ownership checks on single-resource access (findUnique by ID),
 * but this extension prevents accidental data leaks on list/search queries.
 *
 * Usage:
 * ```ts
 * const { db, session } = await prismaForTenant()
 * const campaigns = await db.campaign.findMany({}) // auto-filtered by org
 * ```
 */

// Models that have a direct `organizationId` field
const DIRECT_ORG_MODELS = [
  "team",
  "invoice",
  "addon",
  "contractAssignment",
  "accompanimentPlan",
  "certification",
  "qualityAdjustment",
] as const

export interface TenantScopedResult {
  db: typeof prisma
  session: SessionUser
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type QueryArgs = { args: Record<string, any>; query: (args: Record<string, any>) => Promise<unknown> }

/**
 * Get a tenant-scoped Prisma context.
 * Throws 401 if not authenticated.
 *
 * For ADMIN users, returns the unmodified prisma client (full access).
 * For other roles, injects organizationId filters on supported models.
 *
 * Note: This uses Prisma client extensions (Prisma 4.16+).
 * The extension modifies findMany, findFirst, count, updateMany, deleteMany.
 */
export async function prismaForTenant(): Promise<TenantScopedResult> {
  const session = await getSession()
  if (!session) {
    throw new TenantError("Non authentifié", 401)
  }

  // ADMIN gets unscoped access
  if (session.role === "ADMIN") {
    return { db: prisma, session }
  }

  const orgId = session.organizationId

  function injectOrgFilter({ args, query }: QueryArgs) {
    args.where = { ...args.where, organizationId: orgId }
    return query(args)
  }

  // Create a scoped extension
  const scopedClient = prisma.$extends({
    query: {
      // Direct org models: inject organizationId in where clause
      ...Object.fromEntries(
        DIRECT_ORG_MODELS.map((model) => [
          model,
          {
            findMany: injectOrgFilter,
            findFirst: injectOrgFilter,
            count: injectOrgFilter,
            updateMany: injectOrgFilter,
            deleteMany: injectOrgFilter,
          },
        ])
      ),

      // Campaign: direct organizationId
      campaign: {
        findMany: injectOrgFilter,
        findFirst: injectOrgFilter,
        count: injectOrgFilter,
      },

      // User: scoped to org
      user: {
        findMany: injectOrgFilter,
        count: injectOrgFilter,
      },
    },
  })

  return { db: scopedClient as unknown as typeof prisma, session }
}

/**
 * Error class for tenant isolation failures.
 */
export class TenantError extends Error {
  constructor(
    message: string,
    public statusCode: number = 403
  ) {
    super(message)
    this.name = "TenantError"
  }
}

/**
 * Verify that a specific resource belongs to the current tenant.
 * Use this for single-resource access (findUnique by ID) where
 * the extension can't automatically scope.
 *
 * @param session - Current session
 * @param resourceOrgId - The organizationId of the fetched resource
 * @throws TenantError if access denied
 */
export function assertTenantAccess(
  session: SessionUser,
  resourceOrgId: string | null | undefined
): void {
  if (session.role === "ADMIN") return
  if (session.organizationId === resourceOrgId) return
  throw new TenantError("Accès refusé — ressource hors périmètre")
}
