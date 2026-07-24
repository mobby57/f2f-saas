import { NextResponse } from "next/server"
import { hasValidCronSecret } from "@/lib/webhook-auth"

/**
 * Middleware guard for cron routes.
 *
 * Returns a 401 response if the cron secret is invalid or missing.
 * Returns null if the request is authorized (caller should proceed).
 *
 * Usage:
 * ```ts
 * import { cronGuard } from "@/lib/cron-guard"
 *
 * export async function GET(request: Request) {
 *   const denied = cronGuard(request)
 *   if (denied) return denied
 *   // ... business logic
 * }
 * ```
 */
export function cronGuard(request: Request): NextResponse | null {
  if (!hasValidCronSecret(request)) {
    return NextResponse.json(
      { error: "Non autorisé — cron secret invalide" },
      { status: 401 }
    )
  }
  return null
}
