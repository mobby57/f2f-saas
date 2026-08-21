import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { sendContractForSignature } from "@/lib/signature.service"

/**
 * POST /api/contracts/[id]/sign — Envoyer un contrat en signature électronique
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { id } = await params

  try {
    const result = await sendContractForSignature(id)
    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erreur lors de l'envoi en signature" },
      { status: 500 }
    )
  }
}
