import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { createAdhesion, getRecruiterDayStats, getCampaignAdhesions } from "@/lib/adhesion.service"

/**
 * GET /api/adhesions — Liste les adhésions
 * Query: ?campaignId=xxx&status=VALIDATED&limit=50
 * Ou:    ?myStats=true (stats du jour pour recruteur connecté)
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)

  // Stats du jour pour le recruteur
  if (searchParams.get("myStats") === "true") {
    const stats = await getRecruiterDayStats(session.id)
    return NextResponse.json(stats)
  }

  // Liste par campagne
  const campaignId = searchParams.get("campaignId")
  if (!campaignId) {
    return NextResponse.json({ error: "campaignId ou myStats requis" }, { status: 400 })
  }

  const status = searchParams.get("status") as "PENDING" | "VALIDATED" | "REJECTED" | "CANCELLED" | null
  const adhesions = await getCampaignAdhesions(campaignId, {
    ...(status && { status }),
  })

  return NextResponse.json({ adhesions })
}

/**
 * POST /api/adhesions — Créer une adhésion (flow terrain)
 * Body: { campaignId, donorFirstName, donorLastName, donorEmail, donorPhone?, iban, monthlyAmount, signatureUrl? }
 */
export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  try {
    const body = await request.json()

    const result = await createAdhesion({
      ...body,
      recruiterId: session.id,
    })

    if (!result.success) {
      return NextResponse.json(
        { error: result.error, ibanError: result.ibanError },
        { status: 422 }
      )
    }

    return NextResponse.json(
      { success: true, adhesionId: result.adhesionId },
      { status: 201 }
    )
  } catch (error) {
    return NextResponse.json({ error: "Erreur création adhésion" }, { status: 500 })
  }
}
