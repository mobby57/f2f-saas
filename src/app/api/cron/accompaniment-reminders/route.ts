import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { NetworkNotifications } from "@/lib/notifications.service"
import { cronGuard } from "@/lib/cron-guard"

/**
 * GET /api/cron/accompaniment-reminders — Rappeler aux PME les étapes d'accompagnement en attente
 * 
 * À exécuter hebdomadairement (lundi matin).
 */
export async function GET(request: Request) {
  const denied = cronGuard(request)
  if (denied) return denied
  const reminders: { org: string; step: string; phase: string }[] = []

  // Plans non terminés
  const plans = await prisma.accompanimentPlan.findMany({
    where: { phase: { not: "CERTIFIED" } },
    include: {
      organization: { select: { id: true, name: true } },
      steps: { orderBy: { order: "asc" } },
    },
  })

  for (const plan of plans) {
    // Trouver la prochaine étape à faire
    const nextStep = plan.steps.find((s) => s.status === "TODO" || s.status === "IN_PROGRESS")
    if (!nextStep) continue

    // Vérifier qu'on n'a pas déjà envoyé une notif récemment (7 jours)
    const recentNotif = await prisma.auditLog.findFirst({
      where: {
        action: "notification.accompaniment_step",
        details: { contains: nextStep.title },
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    })

    if (recentNotif) continue // Déjà notifié cette semaine

    await NetworkNotifications.accompanimentStepDue({
      organizationId: plan.organization.id,
      stepTitle: nextStep.title,
      planPhase: plan.phase,
    })

    reminders.push({
      org: plan.organization.name,
      step: nextStep.title,
      phase: plan.phase,
    })
  }

  return NextResponse.json({
    success: true,
    remindersSent: reminders.length,
    reminders,
    sentAt: new Date().toISOString(),
  })
}
