import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { NetworkNotifications } from "@/lib/notifications.service"
import { cronGuard } from "@/lib/cron-guard"

/**
 * GET /api/cron/certification — Réévaluer les certifications de tous les partenaires
 * 
 * À exécuter mensuellement (1er du mois).
 * 
 * Critères :
 * - BRONZE  : Survie M3 ≥ 70%, Audit ≥ 60, Conformité ≥ 80%
 * - SILVER  : Survie M3 ≥ 78%, M6 ≥ 65%, Audit ≥ 70
 * - GOLD    : Survie M6 ≥ 75%, M12 ≥ 60%, Audit ≥ 80
 * - PLATINUM: Survie M12 ≥ 70%, Audit ≥ 90, 12+ mois ancienneté
 */
export async function GET(request: Request) {
  const denied = cronGuard(request)
  if (denied) return denied
  const results: {
    org: string
    previousLevel: string | null
    newLevel: string
    direction: "up" | "down" | "same"
  }[] = []

  // Récupérer les organisations avec des adhésions
  const organizations = await prisma.organization.findMany({
    include: {
      campaigns: {
        include: {
          adhesions: {
            where: { status: "VALIDATED" },
            select: {
              oneMonthOk: true,
              threeMonthOk: true,
              sixMonthOk: true,
              twelveMonthOk: true,
              createdAt: true,
            },
          },
        },
      },
    },
  })

  // Récupérer les certifications actuelles
  const currentCerts = await prisma.certification.findMany({
    orderBy: { evaluatedAt: "desc" },
  })
  const certByOrg = new Map<string, typeof currentCerts[number]>()
  for (const cert of currentCerts) {
    if (!certByOrg.has(cert.organizationId)) {
      certByOrg.set(cert.organizationId, cert)
    }
  }

  for (const org of organizations) {
    const allAdhesions = org.campaigns.flatMap((c) => c.adhesions)
    if (allAdhesions.length < 5) continue // Pas assez de données

    // Calculer les taux de survie
    const withM3 = allAdhesions.filter((a) => a.threeMonthOk !== null)
    const withM6 = allAdhesions.filter((a) => a.sixMonthOk !== null)
    const withM12 = allAdhesions.filter((a) => a.twelveMonthOk !== null)

    const survivalM3 = withM3.length >= 5 ? withM3.filter((a) => a.threeMonthOk).length / withM3.length : null
    const survivalM6 = withM6.length >= 5 ? withM6.filter((a) => a.sixMonthOk).length / withM6.length : null
    const survivalM12 = withM12.length >= 5 ? withM12.filter((a) => a.twelveMonthOk).length / withM12.length : null

    // Ancienneté (mois depuis la première adhésion)
    const firstAdhesion = allAdhesions.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())[0]
    const monthsActive = firstAdhesion
      ? Math.floor((Date.now() - firstAdhesion.createdAt.getTime()) / (30 * 24 * 60 * 60 * 1000))
      : 0

    // Scores (on utilise les mêmes que la certification existante ou on estime)
    const currentCert = certByOrg.get(org.id)
    const auditScore = currentCert?.auditScore || 65
    const complianceRate = currentCert?.complianceRate || 0.80

    // Déterminer le niveau
    let newLevel = "BRONZE"

    if (
      survivalM12 !== null && survivalM12 >= 0.70 &&
      auditScore >= 90 &&
      monthsActive >= 12
    ) {
      newLevel = "PLATINUM"
    } else if (
      survivalM6 !== null && survivalM6 >= 0.75 &&
      (survivalM12 === null || survivalM12 >= 0.60) &&
      auditScore >= 80
    ) {
      newLevel = "GOLD"
    } else if (
      survivalM3 !== null && survivalM3 >= 0.78 &&
      (survivalM6 === null || survivalM6 >= 0.65) &&
      auditScore >= 70
    ) {
      newLevel = "SILVER"
    } else if (
      survivalM3 !== null && survivalM3 >= 0.70 &&
      auditScore >= 60 &&
      complianceRate >= 0.80
    ) {
      newLevel = "BRONZE"
    } else {
      // Sous les seuils bronze — on ne crée pas de certification
      continue
    }

    const previousLevel = currentCert?.level || null
    const RANKS: Record<string, number> = { BRONZE: 1, SILVER: 2, GOLD: 3, PLATINUM: 4 }
    const direction: "up" | "down" | "same" =
      !previousLevel ? "up" :
      RANKS[newLevel] > RANKS[previousLevel] ? "up" :
      RANKS[newLevel] < RANKS[previousLevel] ? "down" : "same"

    // Créer la nouvelle certification
    await prisma.certification.create({
      data: {
        organizationId: org.id,
        level: newLevel as "BRONZE" | "SILVER" | "GOLD" | "PLATINUM",
        previousLevel: previousLevel as "BRONZE" | "SILVER" | "GOLD" | "PLATINUM" | null,
        survivalM3,
        survivalM6,
        survivalM12,
        complianceRate,
        auditScore,
        evaluatedAt: new Date(),
        validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 12 mois
      },
    })

    results.push({
      org: org.name,
      previousLevel,
      newLevel,
      direction,
    })

    // Notifier si changement
    if (direction !== "same") {
      await NetworkNotifications.certificationChanged({
        organizationId: org.id,
        organizationName: org.name,
        previousLevel,
        newLevel,
        direction,
      })
    }
  }

  return NextResponse.json({
    success: true,
    evaluated: results.length,
    changes: results.filter((r) => r.direction !== "same").length,
    results,
    evaluatedAt: new Date().toISOString(),
  })
}
