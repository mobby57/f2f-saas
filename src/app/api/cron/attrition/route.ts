import { NextResponse } from "next/server"
import { runAttritionCheck } from "@/lib/quality.service"

/**
 * GET /api/cron/attrition
 * 
 * Endpoint appelé par un cron (Vercel Cron / externe) chaque jour.
 * Vérifie les adhésions et flag les attritions.
 * 
 * Sécurisé par un token CRON_SECRET en header.
 */
export async function GET(request: Request) {
  // Vérification sécurité cron
  const authHeader = request.headers.get("authorization")
  const cronSecret = process.env.CRON_SECRET

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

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
