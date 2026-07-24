import { NextResponse } from "next/server"
import { runAttritionCheck } from "@/lib/quality.service"
import { cronGuard } from "@/lib/cron-guard"

/**
 * GET /api/cron/attrition
 * 
 * Endpoint appelé par un cron (Vercel Cron / externe) chaque jour.
 * Vérifie les adhésions et flag les attritions.
 * 
 * Sécurisé par un token CRON_SECRET en header.
 */
export async function GET(request: Request) {
  const denied = cronGuard(request)
  if (denied) return denied

  try {
    const result = await runAttritionCheck()

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      ...result,
    })
  } catch (error) {
    console.error("Attrition cron error:", error)
    return NextResponse.json({ error: "Erreur cron attrition" }, { status: 500 })
  }
}
