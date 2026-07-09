import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { autoAssignContract } from "@/lib/auto-assignment.service"

/**
 * POST /api/contracts/[id]/auto-assign — Attribution automatique d'un contrat
 * 
 * Modes :
 * - "auto" (défaut) : exécute l'attribution, crée les campagnes, notifie les partenaires
 * - "supervised" : calcule l'attribution optimale mais ne l'exécute pas (prévisualisation)
 * 
 * Body (optionnel) :
 * { "mode": "auto" | "supervised" }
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
  const body = await request.json().catch(() => ({}))
  const mode = body.mode === "supervised" ? "supervised" : "auto"

  try {
    const result = await autoAssignContract(id, mode as any)

    return NextResponse.json({
      ...result,
      message: mode === "auto"
        ? `${result.assignments.length} partenaire(s) attribué(s) automatiquement`
        : `Prévisualisation : ${result.assignments.length} partenaire(s) proposé(s)`,
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erreur d'attribution" },
      { status: 400 }
    )
  }
}
