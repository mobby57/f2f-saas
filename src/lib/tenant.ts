import { getSession, SessionUser } from "./auth"
import { prisma } from "./prisma"

/**
 * Multi-tenant data access layer.
 * Provides scoped queries based on the current user's organization.
 *
 * Rules:
 * - ADMIN: sees all data (no org filter)
 * - MANAGER: sees only their organization's data
 * - FIELD: sees only their organization's data
 * - CLIENT: sees only their organization's data
 */

export interface TenantContext {
  user: SessionUser
  organizationId: string | null
  isAdmin: boolean
}

/**
 * Get current tenant context from session.
 * Returns null if not authenticated.
 */
export async function getTenantContext(): Promise<TenantContext | null> {
  const user = await getSession()
  if (!user) return null

  return {
    user,
    organizationId: user.organizationId,
    isAdmin: user.role === "ADMIN",
  }
}

/**
 * Build a where clause that enforces tenant isolation.
 * ADMIN sees everything, others see only their org's data.
 *
 * @param ctx - Tenant context
 * @param orgField - The field name for organization ID (defaults to "organizationId")
 */
export function tenantWhere(
  ctx: TenantContext,
  orgField: string = "organizationId"
): Record<string, unknown> {
  // Admin sees all
  if (ctx.isAdmin) return {}

  // Others are scoped to their org
  if (!ctx.organizationId) return { [orgField]: null }
  return { [orgField]: ctx.organizationId }
}

/**
 * Build a where clause for models that don't have a direct organizationId
 * but are related through a campaign (e.g., Adhesion, Mission).
 */
export function tenantWhereByCampaign(ctx: TenantContext): Record<string, unknown> {
  if (ctx.isAdmin) return {}
  if (!ctx.organizationId) return {}

  return {
    campaign: {
      organizationId: ctx.organizationId,
    },
  }
}

/**
 * Build a where clause for users scoped by org.
 */
export function tenantWhereUser(ctx: TenantContext): Record<string, unknown> {
  if (ctx.isAdmin) return {}
  if (!ctx.organizationId) return {}
  return { organizationId: ctx.organizationId }
}

/**
 * Verify that a resource belongs to the current tenant.
 * Returns true if accessible, false if not.
 */
export function belongsToTenant(
  ctx: TenantContext,
  resourceOrgId: string | null
): boolean {
  if (ctx.isAdmin) return true
  return ctx.organizationId === resourceOrgId
}
