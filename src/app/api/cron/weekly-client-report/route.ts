import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendEmail } from "@/lib/email"

/**
 * GET /api/cron/weekly-client-report
 *
 * Envoi automatique du rapport hebdomadaire aux associations clientes.
 * Exécuté chaque lundi matin via un cron job externe.
 *
 * Pour chaque campagne active :
 * - Calcule les KPIs de la semaine écoulée
 * - Génère un résumé textuel
 * - Envoie par email au contact CLIENT de l'organisation
 *
 * Sécurité : vérifie le header x-cron-secret.
 */
export async function GET(request: Request) {
  // Vérification du secret cron
  const cronSecret = request.headers.get("x-cron-secret")
  if (cronSecret !== process.env.CRON_SECRET && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const now = new Date()
  // Semaine précédente
  const weekEnd = new Date(now)
  weekEnd.setDate(now.getDate() - now.getDay()) // Dimanche précédent
  weekEnd.setHours(23, 59, 59, 999)

  const weekStart = new Date(weekEnd)
  weekStart.setDate(weekEnd.getDate() - 6)
  weekStart.setHours(0, 0, 0, 0)

  // Récupérer toutes les campagnes actives
  const campaigns = await prisma.campaign.findMany({
    where: { status: "ACTIVE" },
    include: {
      organization: {
        include: {
          users: {
            where: { role: "CLIENT" },
            select: { email: true, name: true },
          },
        },
      },
    },
  })

  const results: Array<{ campaignId: string; sent: boolean; error?: string }> = []

  for (const campaign of campaigns) {
    // Clients à notifier
    const clients = campaign.organization?.users || []
    if (clients.length === 0) {
      results.push({ campaignId: campaign.id, sent: false, error: "Aucun contact CLIENT" })
      continue
    }

    // Compter les adhésions de la semaine
    const weekAdhesions = await prisma.adhesion.count({
      where: {
        campaignId: campaign.id,
        createdAt: { gte: weekStart, lte: weekEnd },
      },
    })

    const validatedAdhesions = await prisma.adhesion.count({
      where: {
        campaignId: campaign.id,
        createdAt: { gte: weekStart, lte: weekEnd },
        status: "VALIDATED",
      },
    })

    // Missions de la semaine
    const weekMissions = await prisma.mission.findMany({
      where: {
        campaignId: campaign.id,
        date: { gte: weekStart, lte: weekEnd },
      },
      include: {
        checkins: { select: { checkInAt: true, checkOutAt: true } },
      },
    })

    // Calcul des heures
    let totalHours = 0
    for (const mission of weekMissions) {
      for (const checkin of mission.checkins) {
        if (checkin.checkOutAt) {
          totalHours += (new Date(checkin.checkOutAt).getTime() - new Date(checkin.checkInAt).getTime()) / 3600000
        }
      }
    }
    totalHours = Math.round(totalHours * 100) / 100

    const adhesionsPerHour = totalHours > 0 ? Math.round((weekAdhesions / totalHours) * 100) / 100 : 0

    // Formatage de la période
    const periodStr = `${weekStart.toLocaleDateString("fr-FR")} – ${weekEnd.toLocaleDateString("fr-FR")}`

    // Construction de l'email
    const subject = `Rapport hebdomadaire F2F — ${campaign.name} — S${getISOWeek(weekStart)}`

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1e293b;">Rapport hebdomadaire</h2>
        <p style="color: #64748b;">Campagne : <strong>${campaign.name}</strong></p>
        <p style="color: #64748b;">Période : ${periodStr}</p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr style="background: #f1f5f9;">
            <td style="padding: 12px; border: 1px solid #e2e8f0;"><strong>Signatures</strong></td>
            <td style="padding: 12px; border: 1px solid #e2e8f0; text-align: right;">${weekAdhesions}</td>
          </tr>
          <tr>
            <td style="padding: 12px; border: 1px solid #e2e8f0;"><strong>Validées</strong></td>
            <td style="padding: 12px; border: 1px solid #e2e8f0; text-align: right;">${validatedAdhesions}</td>
          </tr>
          <tr style="background: #f1f5f9;">
            <td style="padding: 12px; border: 1px solid #e2e8f0;"><strong>Heures terrain</strong></td>
            <td style="padding: 12px; border: 1px solid #e2e8f0; text-align: right;">${totalHours}h</td>
          </tr>
          <tr>
            <td style="padding: 12px; border: 1px solid #e2e8f0;"><strong>Taux / heure</strong></td>
            <td style="padding: 12px; border: 1px solid #e2e8f0; text-align: right;">${adhesionsPerHour}</td>
          </tr>
          <tr style="background: #f1f5f9;">
            <td style="padding: 12px; border: 1px solid #e2e8f0;"><strong>Missions</strong></td>
            <td style="padding: 12px; border: 1px solid #e2e8f0; text-align: right;">${weekMissions.length}</td>
          </tr>
        </table>

        <p style="color: #64748b; font-size: 13px;">
          Le rapport détaillé est disponible sur votre portail client F2F Manager.
          <br/>Pour accéder au rapport complet (CSV) : connectez-vous et allez dans Rapports > Export hebdomadaire.
        </p>

        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="color: #94a3b8; font-size: 11px;">
          Ce rapport est généré automatiquement par F2F Manager.
          Contact : support@f2f-manager.fr
        </p>
      </div>
    `

    // Envoi à chaque contact client
    for (const client of clients) {
      try {
        await sendEmail({
          to: client.email,
          subject,
          html: htmlBody,
          text: `Rapport hebdomadaire - ${campaign.name}\nPériode: ${periodStr}\nSignatures: ${weekAdhesions}\nValidées: ${validatedAdhesions}\nHeures: ${totalHours}h\nTaux/h: ${adhesionsPerHour}`,
        })
        results.push({ campaignId: campaign.id, sent: true })
      } catch (error) {
        results.push({
          campaignId: campaign.id,
          sent: false,
          error: error instanceof Error ? error.message : "Erreur inconnue",
        })
      }
    }
  }

  return NextResponse.json({
    timestamp: now.toISOString(),
    period: {
      start: weekStart.toISOString(),
      end: weekEnd.toISOString(),
    },
    campaignsProcessed: campaigns.length,
    results,
  })
}

function getISOWeek(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
}
