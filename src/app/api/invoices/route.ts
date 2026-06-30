import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { generateInvoice, listInvoices } from "@/lib/billing"

/**
 * GET /api/invoices — Liste les factures de l'organisation
 * Query params: ?status=DRAFT|ISSUED|PAID&limit=50
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || !["ADMIN", "MANAGER"].includes(session.role)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status") as "DRAFT" | "ISSUED" | "PAID" | null
  const organizationId = searchParams.get("organizationId")

  if (!organizationId) {
    return NextResponse.json({ error: "organizationId requis" }, { status: 400 })
  }

  try {
    const invoices = await listInvoices(organizationId, {
      ...(status && { status }),
      limit: 50,
    })
    return NextResponse.json({ invoices })
  } catch (_error) {
    return NextResponse.json(
      { error: "Erreur lors de la récupération des factures" },
      { status: 500 }
    )
  }
}

/**
 * POST /api/invoices — Générer une facture
 * Body: { organizationId, period: "week" | "month", referenceDate? }
 */
export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé — admin requis" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { organizationId, period, referenceDate } = body

    if (!organizationId || !period) {
      return NextResponse.json(
        { error: "organizationId et period requis" },
        { status: 400 }
      )
    }

    if (!["week", "month"].includes(period)) {
      return NextResponse.json(
        { error: "period doit être 'week' ou 'month'" },
        { status: 400 }
      )
    }

    const result = await generateInvoice(
      organizationId,
      period,
      referenceDate ? new Date(referenceDate) : undefined
    )

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur interne"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
