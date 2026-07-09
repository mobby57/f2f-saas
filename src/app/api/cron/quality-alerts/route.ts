import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { NetworkNotifications } from "@/lib/notifications.service"

/**
 * GET /api/cron/quality-alerts — Vérifier la qualité de tous les partenaires et alerter
 * 
 * À exécuter quotidiennement.
 * 
 * Seuils :
 * - Survie M3 < 70% → alerte "declining"
 * - Survie M3 < 60% → alerte "critical"
 * - Survie M1 < 80% → alerte "declining"
 * - Survie M1 < 70% → alerte "critical"
 */
export async function GET(request: Request) {
  // Vérification sécurité cron
  const authHeader = request.headers.get("authorization")
  const cronSecret = process.env.CRON_SECRET

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const alerts: { org: string; metric: string; value: number; severity: string }[] = []

  // Récupérer les organisations avec des adhésions validées
  const organizations = await prisma.organization.findMany({
    include: {
      campaigns: {
        include: {
          adhesions: {
            where: { status: "VALIDATED" },
            select: {
              id: true,
              oneMonthOk: true,
              threeMonthOk: true,
              sixMonthOk: true,
              createdAt: true,
            },
          },
        },
      },
    },
  })

  for (const org of organizations) {
    const allAdhesions = org.campaigns.flatMap((c) => c.adhesions)
    if (allAdhesions.length < 10) continue // Pas assez de données

    // Calculer survie M1
    const withM1 = allAdhesions.filter((a) => a.oneMonthOk !== null)
    if (withM1.length >= 5) {
      const survivalM1 = withM1.filter((a) => a.oneMonthOk === true).length / withM1.length

      if (survivalM1 < 0.70) {
        await NetworkNotifications.qualityAlert({
          organizationId: org.id,
          organizationName: org.name,
          metric: "Survie M1",
          currentValue: survivalM1,
          threshold: 0.70,
          trend: "critical",
        })
        alerts.push({ org: org.name, metric: "Survie M1", value: survivalM1, severity: "critical" })
      } else if (survivalM1 < 0.80) {
        await NetworkNotifications.qualityAlert({
          organizationId: org.id,
          organizationName: org.name,
          metric: "Survie M1",
          currentValue: survivalM1,
          threshold: 0.80,
          trend: "declining",
        })
        alerts.push({ org: org.name, metric: "Survie M1", value: survivalM1, severity: "declining" })
      }
    }

    // Calculer survie M3
    const withM3 = allAdhesions.filter((a) => a.threeMonthOk !== null)
    if (withM3.length >= 5) {
      const survivalM3 = withM3.filter((a) => a.threeMonthOk === true).length / withM3.length

      if (survivalM3 < 0.60) {
        await NetworkNotifications.qualityAlert({
          organizationId: org.id,
          organizationName: org.name,
          metric: "Survie M3",
          currentValue: survivalM3,
          threshold: 0.60,
          trend: "critical",
        })
        alerts.push({ org: org.name, metric: "Survie M3", value: survivalM3, severity: "critical" })
      } else if (survivalM3 < 0.70) {
        await NetworkNotifications.qualityAlert({
          organizationId: org.id,
          organizationName: org.name,
          metric: "Survie M3",
          currentValue: survivalM3,
          threshold: 0.70,
          trend: "declining",
        })
        alerts.push({ org: org.name, metric: "Survie M3", value: survivalM3, severity: "declining" })
      }
    }

    // Calculer survie M6
    const withM6 = allAdhesions.filter((a) => a.sixMonthOk !== null)
    if (withM6.length >= 5) {
      const survivalM6 = withM6.filter((a) => a.sixMonthOk === true).length / withM6.length

      if (survivalM6 < 0.55) {
        await NetworkNotifications.qualityAlert({
          organizationId: org.id,
          organizationName: org.name,
          metric: "Survie M6",
          currentValue: survivalM6,
          threshold: 0.55,
          trend: "critical",
        })
        alerts.push({ org: org.name, metric: "Survie M6", value: survivalM6, severity: "critical" })
      } else if (survivalM6 < 0.65) {
        await NetworkNotifications.qualityAlert({
          organizationId: org.id,
          organizationName: org.name,
          metric: "Survie M6",
          currentValue: survivalM6,
          threshold: 0.65,
          trend: "declining",
        })
        alerts.push({ org: org.name, metric: "Survie M6", value: survivalM6, severity: "declining" })
      }
    }
  }

  return NextResponse.json({
    success: true,
    alertsGenerated: alerts.length,
    alerts,
    checkedAt: new Date().toISOString(),
  })
}
