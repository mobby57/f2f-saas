import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { logger } from "@/lib/logger"
import { apm } from "@/lib/apm"

// ─── TYPES ──────────────────────────────────────────────────────────────────

type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE"

type RouteContext = {
  params?: Promise<Record<string, string>>
}

type HandlerFn = (
  request: NextRequest,
  context: { session: Session; params: Record<string, string> }
) => Promise<NextResponse | Response>

type Session = {
  id: string
  email: string
  role: "ADMIN" | "MANAGER" | "FIELD" | "CLIENT"
  organizationId: string
}

interface RouteConfig {
  /** Which roles can access this route. Empty = any authenticated user. */
  roles?: Session["role"][]
  /** If true, no authentication required (webhooks, public endpoints) */
  public?: boolean
}

// ─── PAGINATION ─────────────────────────────────────────────────────────────

export interface PaginationParams {
  page: number
  limit: number
  skip: number
  take: number
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

/**
 * Parse pagination from URL search params.
 * Defaults: page=1, limit=20, max limit=100
 */
export function parsePagination(request: NextRequest): PaginationParams {
  const { searchParams } = new URL(request.url)
  const rawPage = parseInt(searchParams.get("page") || "1")
  const rawLimit = parseInt(searchParams.get("limit") || "20")
  const page = Math.max(1, isNaN(rawPage) ? 1 : rawPage)
  const limit = Math.min(100, Math.max(1, isNaN(rawLimit) ? 20 : rawLimit))
  return {
    page,
    limit,
    skip: (page - 1) * limit,
    take: limit,
  }
}

/**
 * Build a standardized paginated response.
 */
export function paginatedResponse<T>(data: T[], total: number, params: PaginationParams): NextResponse {
  return NextResponse.json({
    data,
    pagination: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages: Math.ceil(total / params.limit),
    },
  })
}

// ─── ERROR RESPONSE ─────────────────────────────────────────────────────────

interface ApiError {
  error: string
  code?: string
  details?: unknown
}

function errorResponse(status: number, error: string, details?: unknown): NextResponse<ApiError> {
  const body: ApiError = { error }
  if (details) body.details = details
  return NextResponse.json(body, { status })
}

// ─── ROUTE HANDLER WRAPPER ──────────────────────────────────────────────────

/**
 * Wrap an API route handler with:
 * - Authentication + RBAC
 * - Try/catch error handling with structured logging
 * - Standardized error responses
 *
 * Usage:
 * ```ts
 * export const GET = apiHandler({ roles: ["ADMIN", "MANAGER"] }, async (req, { session, params }) => {
 *   const data = await prisma.mission.findMany(...)
 *   return NextResponse.json(data)
 * })
 * ```
 */
export function apiHandler(config: RouteConfig, handler: HandlerFn) {
  return async (request: NextRequest, context?: RouteContext) => {
    const startTime = Date.now()
    const { pathname } = new URL(request.url)
    const requestId = crypto.randomUUID().slice(0, 8)
    let session: Session | null = null

    try {
      // ── Auth ──────────────────────────────────────────────────────

      if (!config.public) {
        session = await getSession() as Session | null
        if (!session) {
          return errorResponse(401, "Non authentifié")
        }

        if (config.roles && config.roles.length > 0 && !config.roles.includes(session.role)) {
          logger.warn(
            { pathname, method: request.method, userId: session.id, tenantId: session.organizationId, role: session.role, requestId },
            "RBAC denied"
          )
          return errorResponse(403, "Accès refusé")
        }
      }

      // ── Params ────────────────────────────────────────────────────
      const params = context?.params ? await context.params : {}

      // ── Execute handler ───────────────────────────────────────────
      const response = await handler(request, {
        session: session!,
        params,
      })

      // ── Log success ───────────────────────────────────────────────
      const duration = Date.now() - startTime

      // ── APM tracking ──────────────────────────────────────────────
      apm.recordLatency(pathname, request.method, duration, response.status)

      if (duration > 1000) {
        logger.warn(
          { pathname, method: request.method, duration, requestId, tenantId: session?.organizationId, userId: session?.id },
          "Slow API response"
        )
      }

      return response
    } catch (error) {
      const duration = Date.now() - startTime

      // ── APM error tracking ────────────────────────────────────────
      apm.recordLatency(pathname, request.method, duration, 500)
      apm.recordError(pathname, error instanceof Error ? error.constructor.name : 'Unknown')

      // ── Prisma known errors ───────────────────────────────────────
      if (isPrismaError(error)) {
        const { status, message } = handlePrismaError(error)
        logger.warn(
          { pathname, method: request.method, duration, prismaCode: error.code, requestId, tenantId: session?.organizationId },
          message
        )
        return errorResponse(status, message)
      }

      // ── Validation errors (Zod) ───────────────────────────────────
      if (isZodError(error)) {
        return errorResponse(400, "Données invalides", error.errors)
      }

      // ── Unexpected errors ─────────────────────────────────────────
      logger.error(
        { pathname, method: request.method, duration, error: error instanceof Error ? error.message : String(error), requestId, tenantId: session?.organizationId, userId: session?.id },
        "Unhandled API error"
      )

      return errorResponse(500, "Erreur interne du serveur")
    }
  }
}

// ─── PRISMA ERROR HANDLING ──────────────────────────────────────────────────

interface PrismaError {
  code: string
  meta?: Record<string, unknown>
  message: string
}

function isPrismaError(error: unknown): error is PrismaError {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as PrismaError).code === "string" &&
    (error as PrismaError).code.startsWith("P")
  )
}

function handlePrismaError(error: PrismaError): { status: number; message: string } {
  switch (error.code) {
    case "P2002":
      return { status: 409, message: "Cette ressource existe déjà (conflit d'unicité)" }
    case "P2025":
      return { status: 404, message: "Ressource introuvable" }
    case "P2003":
      return { status: 400, message: "Référence invalide (clé étrangère)" }
    case "P2014":
      return { status: 400, message: "Violation de contrainte relationnelle" }
    default:
      return { status: 500, message: "Erreur base de données" }
  }
}

// ─── ZOD ERROR HANDLING ─────────────────────────────────────────────────────

interface ZodError {
  errors: Array<{ path: (string | number)[]; message: string }>
  name: string
}

function isZodError(error: unknown): error is ZodError {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as ZodError).name === "ZodError"
  )
}
