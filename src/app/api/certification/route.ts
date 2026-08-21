import { NextRequest, NextResponse } from "next/server"
import {
  evaluateCertification,
  calculateMonthlyAdjustments,
  CERTIFICATION_CRITERIA,
  BONUS_RULES,
  PENALTY_RULES,
} from "@/lib/certification.service"

/**
 * GET /api/certification
 *
 * Query params:
 * - action: "evaluate" | "adjustments" | "criteria"
 * - organizationId (required for evaluate/adjustments)
 * - monthsInNetwork, survivalM3, survivalM6, survivalM12, complianceRate, auditScore (for evaluate)
 * - period, totalAdhesions, attritionM1, attritionM3, attritionM6 (for adjustments)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get("action") || "criteria"

  // Default: return certification criteria and rules
  if (action === "criteria") {
    return NextResponse.json({
      certificationLevels: CERTIFICATION_CRITERIA,
      bonusRules: BONUS_RULES,
      penaltyRules: PENALTY_RULES,
    })
  }

  const organizationId = searchParams.get("organizationId")
  if (!organizationId) {
    return NextResponse.json({ error: "organizationId required" }, { status: 400 })
  }

  // Evaluate certification level
  if (action === "evaluate") {
    const evaluation = evaluateCertification({
      organizationId,
      monthsInNetwork: Number(searchParams.get("monthsInNetwork") || "3"),
      survivalM3: parseFloat(searchParams.get("survivalM3") || "") || null,
      survivalM6: parseFloat(searchParams.get("survivalM6") || "") || null,
      survivalM12: parseFloat(searchParams.get("survivalM12") || "") || null,
      complianceRate: parseFloat(searchParams.get("complianceRate") || "") || null,
      auditScore: parseFloat(searchParams.get("auditScore") || "") || null,
      currentLevel: (searchParams.get("currentLevel") as "BRONZE" | "SILVER" | "GOLD" | "PLATINUM") || "BRONZE",
    })

    return NextResponse.json(evaluation)
  }

  // Calculate monthly adjustments (bonus/malus)
  if (action === "adjustments") {
    const period = searchParams.get("period") || new Date().toISOString().slice(0, 7)
    const totalAdhesions = Number(searchParams.get("totalAdhesions") || "0")

    if (totalAdhesions <= 0) {
      return NextResponse.json({ error: "totalAdhesions must be > 0" }, { status: 400 })
    }

    const result = calculateMonthlyAdjustments({
      organizationId,
      period,
      totalAdhesions,
      survivalM3: parseFloat(searchParams.get("survivalM3") || "") || null,
      survivalM6: parseFloat(searchParams.get("survivalM6") || "") || null,
      survivalM12: parseFloat(searchParams.get("survivalM12") || "") || null,
      attritionM1: parseFloat(searchParams.get("attritionM1") || "") || null,
      attritionM3: parseFloat(searchParams.get("attritionM3") || "") || null,
      attritionM6: parseFloat(searchParams.get("attritionM6") || "") || null,
    })

    return NextResponse.json(result)
  }

  return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 })
}
