import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { generateMonthlyPartnerReport, generateNetworkReport } from "@/lib/reporting.service"
import { sendNotification } from "@/lib/notifications.service"
import { cronGuard } from "@/lib/cron-guard"

/**
 * GET /api/cron/monthly-reports — Génération et envoi des rapports mensuels
 * 
 * À exécuter le 2 de chaque mois.
 * 
 * Génère :
 * 1. Rapport réseau global (pour Admin/MS Conseil)
 * 2. Rapport qualité par partenaire (pour chaque Manager)
 * 3. Notification à chaque destinataire
 */
export async function GET(request: Request) {
  const denied = cronGuard(request)
  if (denied) return denied
  const now = new Date()
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const period = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, "0")}`

  // 1. Rapport réseau (admin)
  const networkReport = await generateNetworkReport(lastMonth)

  await sendNotification({
    type: "NETWORK_ANNOUNCEMENT",
    priority: "LOW",
    title: `📊 Rapport réseau ${period}`,
    message: `${networkReport.network.totalAdhesions} adhésions, ${networkReport.network.totalMargin.toLocaleString("fr-FR")}€ de marge, ${networkReport.alerts.length} alertes.`,
    target: { type: "admin" },
    metadata: { period, type: "network_report" },
    actionUrl: "/dashboard/orchestrator",
    actionLabel: "Voir le rapport",
  })

  // 2. Rapports par partenaire
  const activeOrgs = await prisma.organization.findMany({
    where: { contractAssignments: { some: { status: "ACTIVE" } } },
    select: { id: true, name: true },
  })

  const partnerReports: { org: string; score: number; tier: string }[] = []

  for (const org of activeOrgs) {
    try {
      const report = await generateMonthlyPartnerReport(org.id, lastMonth)

      partnerReports.push({
        org: org.name,
        score: report.quality.overallScore,
        tier: report.financial.retrocessionTier,
      })

      // Notifier le partenaire
      await sendNotification({
        type: "NETWORK_ANNOUNCEMENT",
        priority: "LOW",
        title: `📊 Votre rapport qualité ${period}`,
        message: `Score global : ${report.quality.overallScore}/100 • Rétrocession : ${report.financial.totalRetrocession.toLocaleString("fr-FR")}€ • ${report.quality.trend === "improving" ? "↑ En hausse" : report.quality.trend === "declining" ? "↓ En baisse" : "→ Stable"}`,
        target: { type: "organization", organizationId: org.id },
        metadata: { period, report: "monthly_quality" },
        actionUrl: "/dashboard/partner",
        actionLabel: "Voir mon rapport",
      })
    } catch {
      // Skip orgs without enough data
    }
  }

  // 3. Stocker le rapport réseau pour consultation ultérieure
  await prisma.auditLog.create({
    data: {
      action: "report.network.monthly",
      resource: "report",
      details: JSON.stringify(networkReport),
      status: "SUCCESS",
    },
  })

  return NextResponse.json({
    success: true,
    period,
    networkReport: {
      partners: networkReport.network.activePartners,
      adhesions: networkReport.network.totalAdhesions,
      margin: networkReport.network.totalMargin,
      alerts: networkReport.alerts.length,
    },
    partnerReports: partnerReports.length,
    generatedAt: new Date().toISOString(),
  })
}
