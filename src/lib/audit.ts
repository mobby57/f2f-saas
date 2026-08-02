import { prisma } from "./prisma"
import { logger } from "./logger"

// ─── Types ──────────────────────────────────────────────────────────────────

export interface AuditContext {
  userId?: string
  userEmail?: string
  userRole?: string
  organizationId?: string
  ipAddress?: string
  userAgent?: string
  requestId?: string
}

export interface AuditEntry {
  action: string // "adhesion.create", "user.login", "invoice.issue"
  resource: string // "adhesion", "user", "invoice"
  resourceId?: string
  details?: Record<string, unknown>
  status?: "SUCCESS" | "FAILURE" | "DENIED"
  errorMessage?: string
}

// ─── Audit Service ──────────────────────────────────────────────────────────

/**
 * Write an audit log entry.
 * Non-blocking: errors are logged but don't propagate.
 */
export async function audit(ctx: AuditContext, entry: AuditEntry): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: ctx.userId ?? null,
        userEmail: ctx.userEmail ?? null,
        userRole: ctx.userRole ?? null,
        organizationId: ctx.organizationId ?? null,
        ipAddress: ctx.ipAddress ?? null,
        userAgent: ctx.userAgent ?? null,
        requestId: ctx.requestId ?? null,
        action: entry.action,
        resource: entry.resource,
        resourceId: entry.resourceId ?? null,
        details: entry.details ? JSON.stringify(entry.details) : null,
        status: entry.status ?? "SUCCESS",
        errorMessage: entry.errorMessage ?? null,
      },
    })

    logger.debug(
      {
        action: entry.action,
        resource: entry.resource,
        resourceId: entry.resourceId,
        userId: ctx.userId,
      },
      `Audit: ${entry.action}`
    )
  } catch (error) {
    // Audit should NEVER break the main flow
    logger.error(
      {
        error,
        action: entry.action,
        resource: entry.resource,
        resourceId: entry.resourceId,
        status: entry.status,
        userId: ctx.userId,
        organizationId: ctx.organizationId,
      },
      "Failed to write audit log"
    )
  }
}

/**
 * Convenience: audit from a Next.js request + session.
 */
export function auditFromRequest(
  request: Request,
  session: { id: string; email: string; role: string; organizationId?: string | null } | null
): AuditContext {
  return {
    userId: session?.id,
    userRole: session?.role,
    organizationId: session?.organizationId ?? undefined,
    ipAddress:
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      undefined,
    userAgent: request.headers.get("user-agent") || undefined,
    requestId: request.headers.get("x-request-id") || crypto.randomUUID(),
  }
}

// ─── Pre-built audit actions ────────────────────────────────────────────────

export const AuditActions = {
  // Auth
  LOGIN_SUCCESS: "auth.login.success",
  LOGIN_FAILED: "auth.login.failed",
  LOGOUT: "auth.logout",
  REGISTER: "auth.register",

  // Adhesions
  ADHESION_CREATE: "adhesion.create",
  ADHESION_VALIDATE: "adhesion.validate",
  ADHESION_REJECT: "adhesion.reject",
  ADHESION_CANCEL: "adhesion.cancel",

  // Campaigns
  CAMPAIGN_CREATE: "campaign.create",
  CAMPAIGN_UPDATE: "campaign.update",

  // Invoices
  INVOICE_GENERATE: "invoice.generate",
  INVOICE_ISSUE: "invoice.issue",
  INVOICE_PAID: "invoice.paid",

  // Users
  USER_CREATE: "user.create",
  USER_UPDATE: "user.update",
  USER_DELETE: "user.delete",

  // Form templates
  TEMPLATE_CREATE: "template.create",
  TEMPLATE_UPDATE: "template.update",
  TEMPLATE_DELETE: "template.delete",

  // Organizations
  ORG_CREATE: "organization.create",
  ORG_UPDATE: "organization.update",

  // Exports
  EXPORT_CSV: "export.csv",
  EXPORT_PDF: "export.pdf",

  // System
  CRON_RUN: "system.cron",
  WEBHOOK_RECEIVED: "system.webhook",
} as const

// ─── Query helpers ──────────────────────────────────────────────────────────

/**
 * Get recent audit logs for an organization.
 */
export async function getAuditLogs(options: {
  organizationId?: string
  userId?: string
  resource?: string
  action?: string
  limit?: number
  offset?: number
  since?: Date
}) {
  const where: Record<string, unknown> = {}

  if (options.organizationId) where.organizationId = options.organizationId
  if (options.userId) where.userId = options.userId
  if (options.resource) where.resource = options.resource
  if (options.action) where.action = { contains: options.action }
  if (options.since) where.createdAt = { gte: options.since }

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: options.limit ?? 50,
      skip: options.offset ?? 0,
    }),
    prisma.auditLog.count({ where }),
  ])

  return { logs, total }
}

/**
 * Get audit trail for a specific resource.
 */
export async function getResourceAuditTrail(resource: string, resourceId: string) {
  return prisma.auditLog.findMany({
    where: { resource, resourceId },
    orderBy: { createdAt: "asc" },
  })
}
