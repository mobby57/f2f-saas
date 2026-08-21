import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import {
  scanAllDonorsRisk,
  calculateDonorRiskScore,
  triggerEngageRetain,
  generateDowngradeOffer,
  applyDowngrade,
  identifyUpgradeCandidates,
  generateImpactReport,
} from "@/lib/donor-retention.service"

/**
 * Verify that an adhesion belongs to the caller's organization.
 * Returns the adhesion if accessible, or null.
 */
async function verifyAdhesionAccess(adhesionId: string, session: { role: string; organizationId: string | null }) {
  const adhesion = await prisma.adhesion.findUnique({
    where: { id: adhesionId },
    select: { id: true, campaign: { select: { organizationId: true } } },
  })
  if (!adhesion) return null
  if (session.role === "ADMIN") return adhesion
  if (adhesion.campaign.organizationId !== session.organizationId) return null
  return adhesion
}

/**
 * GET /api/retention — Dashboard de rétention donateur
 * 
 * Query params :
 * - action=scan : scanner tous les donateurs
 * - action=risk&id=xxx : score de risque d'un donateur
 * - action=upgrades : candidats à l'upgrade
 * - action=impact&id=xxx : rapport d'impact d'un donateur
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || !["ADMIN", "MANAGER", "CLIENT"].includes(session.role)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const action = searchParams.get("action") || "scan"
  const id = searchParams.get("id")

  const orgId = session.role === "ADMIN" ? undefined : session.organizationId || undefined

  switch (action) {
    case "scan": {
      const result = await scanAllDonorsRisk(orgId)
      return NextResponse.json(result)
    }

    case "risk": {
      if (!id) return NextResponse.json({ error: "id requis" }, { status: 400 })
      // Tenant isolation: verify adhesion belongs to caller's org
      const adhesion = await verifyAdhesionAccess(id, session)
      if (!adhesion) return NextResponse.json({ error: "Adhésion introuvable ou accès refusé" }, { status: 403 })
      const risk = await calculateDonorRiskScore(id)
      return NextResponse.json(risk)
    }

    case "upgrades": {
      const candidates = await identifyUpgradeCandidates(orgId)
      return NextResponse.json({ candidates, count: candidates.length })
    }

    case "impact": {
      if (!id) return NextResponse.json({ error: "id requis" }, { status: 400 })
      // Tenant isolation: verify adhesion belongs to caller's org
      const adhesion = await verifyAdhesionAccess(id, session)
      if (!adhesion) return NextResponse.json({ error: "Adhésion introuvable ou accès refusé" }, { status: 403 })
      const report = await generateImpactReport(id)
      return NextResponse.json(report)
    }

    default:
      return NextResponse.json({ error: "Action inconnue" }, { status: 400 })
  }
}

/**
 * POST /api/retention — Actions de rétention
 * 
 * Body :
 * - { action: "engage", adhesionId, riskLevel } → déclencher séquence
 * - { action: "downgrade", adhesionId, newAmount } → appliquer un downgrade
 * - { action: "offer", currentAmount } → générer une offre de downgrade
 */
export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session || !["ADMIN", "MANAGER"].includes(session.role)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const body = await request.json()

  switch (body.action) {
    case "engage": {
      if (!body.adhesionId) return NextResponse.json({ error: "adhesionId requis" }, { status: 400 })
      // Tenant isolation: verify adhesion belongs to caller's org
      const adhesion = await verifyAdhesionAccess(body.adhesionId, session)
      if (!adhesion) return NextResponse.json({ error: "Adhésion introuvable ou accès refusé" }, { status: 403 })
      const actions = await triggerEngageRetain(body.adhesionId, body.riskLevel)
      return NextResponse.json({ success: true, actions: actions.length })
    }

    case "downgrade": {
      if (!body.adhesionId) return NextResponse.json({ error: "adhesionId requis" }, { status: 400 })
      // Tenant isolation: verify adhesion belongs to caller's org
      const adhesion = await verifyAdhesionAccess(body.adhesionId, session)
      if (!adhesion) return NextResponse.json({ error: "Adhésion introuvable ou accès refusé" }, { status: 403 })
      await applyDowngrade(body.adhesionId, body.newAmount)
      return NextResponse.json({ success: true, message: "Downgrade appliqué" })
    }

    case "offer": {
      const offer = generateDowngradeOffer(body.currentAmount)
      return NextResponse.json(offer)
    }

    default:
      return NextResponse.json({ error: "Action inconnue" }, { status: 400 })
  }
}
