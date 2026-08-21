import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { getAuditLogs } from "@/lib/audit"

/**
 * GET /api/audit — Query audit logs.
 * Access: ADMIN, MANAGER (org-scoped), CLIENT (org-scoped, read-only)
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  // FIELD users cannot access audit logs
  if (session.role === "FIELD") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const resource = searchParams.get("resource") || undefined
  const action = searchParams.get("action") || undefined
  const userId = searchParams.get("userId") || undefined
  const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 200)
  const offset = parseInt(searchParams.get("offset") || "0")
  const since = searchParams.get("since") ? new Date(searchParams.get("since")!) : undefined

  // Tenant isolation: non-ADMIN only see their org's logs
  const organizationId = session.role === "ADMIN"
    ? (searchParams.get("organizationId") || undefined)
    : (session.organizationId || undefined)

  const result = await getAuditLogs({
    organizationId,
    userId,
    resource,
    action,
    limit,
    offset,
    since,
  })

  return NextResponse.json({
    data: result.logs,
    pagination: {
      total: result.total,
      limit,
      offset,
      hasMore: offset + limit < result.total,
    },
  })
}
