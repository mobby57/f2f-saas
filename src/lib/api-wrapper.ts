import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { logger, createRequestLogger } from '@/lib/logger'
import { audit, auditFromRequest, AuditActions } from '@/lib/audit'

type SessionUser = {
  id: string
  email: string
  name: string
  role: string
  organizationId?: string | null
}

type RouteContext = {
  session: SessionUser | null
  requestId: string
  log: ReturnType<typeof createRequestLogger>
  startTime: number
}

type RouteHandler = (
  request: NextRequest,
  ctx: RouteContext,
  params?: Record<string, string>
) => Promise<NextResponse>

interface WithApiOptions {
  /** Require authentication (default: true) */
  auth?: boolean
  /** Allowed roles (empty = all authenticated roles) */
  roles?: string[]
  /** Audit action to log on success */
  auditAction?: string
  /** Resource type for audit */
  auditResource?: string
  /** Rate limit preset key */
  rateLimit?: 'auth' | 'api' | 'export' | 'pdf'
}

/**
 * Higher-order wrapper for API route handlers.
 * Provides: logging, auth, role check, audit, error handling, timing.
 *
 * Usage:
 *   export const POST = withApi({ roles: ['ADMIN', 'MANAGER'], auditAction: 'campaign.create', auditResource: 'campaign' },
 *     async (request, { session, log }) => {
 *       log.info('Creating campaign')
 *       // ... route logic ...
 *       return NextResponse.json(result, { status: 201 })
 *     }
 *   )
 */
export function withApi(options: WithApiOptions, handler: RouteHandler) {
  const { auth = true, roles = [], auditAction, auditResource } = options

  return async (request: NextRequest, routeParams?: { params?: Promise<Record<string, string>> }) => {
    const requestId = request.headers.get('x-request-id') || crypto.randomUUID()
    const startTime = performance.now()
    const method = request.method
    const path = new URL(request.url).pathname

    // Session
    let session: SessionUser | null = null
    if (auth) {
      session = await getSession()
      if (!session) {
        logger.warn({ requestId, method, path }, 'Unauthorized request')
        return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
      }

      // Role check
      if (roles.length > 0 && !roles.includes(session.role)) {
        logger.warn({ requestId, method, path, role: session.role, required: roles }, 'Forbidden: role not allowed')

        // Audit denied access
        if (auditAction) {
          const ctx = auditFromRequest(request, session)
          await audit(ctx, {
            action: auditAction,
            resource: auditResource || 'unknown',
            status: 'DENIED',
            details: { requiredRoles: roles },
          })
        }

        return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
      }
    }

    // Request-scoped logger
    const log = createRequestLogger({
      requestId,
      userId: session?.id,
      organizationId: session?.organizationId || undefined,
      method,
      path,
    })

    // Resolve route params if present
    const params = routeParams?.params ? await routeParams.params : undefined

    try {
      const response = await handler(request, { session, requestId, log, startTime }, params)
      const duration = Math.round(performance.now() - startTime)
      const status = response.status

      // Log the request
      const logData = { duration, status, requestId }
      if (status >= 500) {
        log.error(logData, `${method} ${path} → ${status} (${duration}ms)`)
      } else if (status >= 400) {
        log.warn(logData, `${method} ${path} → ${status} (${duration}ms)`)
      } else {
        log.info(logData, `${method} ${path} → ${status} (${duration}ms)`)
      }

      // Add request ID to response
      response.headers.set('x-request-id', requestId)

      return response
    } catch (error) {
      const duration = Math.round(performance.now() - startTime)
      log.error({ error, duration, requestId }, `${method} ${path} → 500 UNHANDLED`)

      // Audit failures
      if (auditAction && session) {
        const ctx = auditFromRequest(request, session)
        await audit(ctx, {
          action: auditAction,
          resource: auditResource || 'unknown',
          status: 'FAILURE',
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
        })
      }

      return NextResponse.json(
        { error: 'Erreur interne du serveur' },
        { status: 500, headers: { 'x-request-id': requestId } }
      )
    }
  }
}
