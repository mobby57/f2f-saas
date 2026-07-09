import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { findBestPartners, proposeAllocation } from "@/lib/matching.service"

// GET /api/contracts/[id]/match — Trouver les meilleurs partenaires pour un contrat
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { id } = await params

  const contract = await prisma.contract.findUnique({
    where: { id },
    include: {
      assignments: true,
    },
  })

  if (!contract) {
    return NextResponse.json({ error: "Contrat introuvable" }, { status: 404 })
  }

  // Calculer le volume restant à attribuer
  const alreadyAssigned = contract.assignments.reduce((sum, a) => sum + a.volumeAssigned, 0)
  const volumeNeeded = contract.volumeTarget - alreadyAssigned

  if (volumeNeeded <= 0) {
    return NextResponse.json({
      message: "Le volume du contrat est déjà entièrement attribué",
      volumeTarget: contract.volumeTarget,
      alreadyAssigned,
      volumeNeeded: 0,
      candidates: [],
      allocation: [],
    })
  }

  // Parser les zones du contrat
  let zones: string[] = []
  if (contract.zones) {
    try {
      zones = JSON.parse(contract.zones)
    } catch {
      zones = []
    }
  }

  // Paramètres optionnels
  const { searchParams } = new URL(request.url)
  const minCert = searchParams.get("minCertification") || undefined
  const maxPartners = parseInt(searchParams.get("maxPartners") || "3")

  // Lancer le matching
  const candidates = await findBestPartners({
    contractId: id,
    zones,
    volumeNeeded,
    minCertification: minCert,
  })

  // Proposer une allocation
  const allocation = proposeAllocation(candidates, volumeNeeded, maxPartners)

  return NextResponse.json({
    contract: {
      id: contract.id,
      reference: contract.reference,
      clientName: contract.clientName,
      volumeTarget: contract.volumeTarget,
      zones,
    },
    volumeNeeded,
    alreadyAssigned,
    candidates,
    allocation,
    meta: {
      totalCandidates: candidates.length,
      topScore: candidates[0]?.score || 0,
      zonesSearched: zones,
    },
  })
}
