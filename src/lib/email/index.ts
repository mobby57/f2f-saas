import { Resend } from "resend"

// Lazy singleton Resend client
let resendInstance: Resend | null = null

function getResend(): Resend {
  if (!resendInstance) {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      throw new Error("RESEND_API_KEY is not configured")
    }
    resendInstance = new Resend(apiKey)
  }
  return resendInstance
}

const FROM_EMAIL = process.env.EMAIL_FROM ?? "F2F OS <noreply@f2f-saas.com>"

// ─── TYPES ──────────────────────────────────────────────────────────────────

interface EmailResult {
  success: boolean
  id?: string
  error?: string
}

// ─── SEND HELPER ────────────────────────────────────────────────────────────

async function send(
  to: string,
  subject: string,
  html: string
): Promise<EmailResult> {
  try {
    const { data, error } = await getResend().emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      html,
    })

    if (error) {
      console.error("[Email] Error:", error)
      return { success: false, error: error.message }
    }

    return { success: true, id: data?.id }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    console.error("[Email] Exception:", message)
    return { success: false, error: message }
  }
}

// ─── TEMPLATES ──────────────────────────────────────────────────────────────

/**
 * Email recruteur : rappel mission J-1
 */
export async function sendMissionReminder(
  to: string,
  recruiterName: string,
  missionDate: string,
  missionLocation: string,
  campaignName: string
): Promise<EmailResult> {
  const html = `
    <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #1e40af;">📍 Rappel mission demain</h2>
      <p>Bonjour <strong>${recruiterName}</strong>,</p>
      <p>Tu as une mission prévue demain :</p>
      <div style="background: #f8fafc; border-left: 4px solid #3b82f6; padding: 16px; margin: 16px 0; border-radius: 4px;">
        <p style="margin: 0;"><strong>📅 Date :</strong> ${missionDate}</p>
        <p style="margin: 8px 0 0;"><strong>📍 Lieu :</strong> ${missionLocation}</p>
        <p style="margin: 8px 0 0;"><strong>🎯 Campagne :</strong> ${campaignName}</p>
      </div>
      <p>Prépare ton matériel et repose-toi bien. Bonne chance ! 💪</p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="font-size: 12px; color: #94a3b8;">F2F OS — Field Fundraising Platform</p>
    </div>
  `
  return send(to, `📍 Mission demain — ${missionLocation}`, html)
}

/**
 * Email recruteur : performance journalière
 */
export async function sendDailyPerformance(
  to: string,
  recruiterName: string,
  stats: { validated: number; total: number; revenue: number; rank?: number }
): Promise<EmailResult> {
  const conversionRate = stats.total > 0 ? Math.round((stats.validated / stats.total) * 100) : 0
  const emoji = stats.validated >= 5 ? "🏆" : stats.validated >= 3 ? "👍" : "💪"

  const html = `
    <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #1e40af;">${emoji} Résumé de ta journée</h2>
      <p>Bravo <strong>${recruiterName}</strong> !</p>
      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 20px; border-radius: 8px; margin: 16px 0;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0;"><strong>✅ Validées</strong></td>
            <td style="text-align: right; font-size: 20px; font-weight: bold; color: #16a34a;">${stats.validated}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0;"><strong>📊 Conversion</strong></td>
            <td style="text-align: right; font-size: 20px; font-weight: bold;">${conversionRate}%</td>
          </tr>
          <tr>
            <td style="padding: 8px 0;"><strong>💰 Revenu généré</strong></td>
            <td style="text-align: right; font-size: 20px; font-weight: bold; color: #2563eb;">${stats.revenue} €</td>
          </tr>
          ${stats.rank ? `<tr><td style="padding: 8px 0;"><strong>🏅 Classement</strong></td><td style="text-align: right; font-size: 20px; font-weight: bold;">#${stats.rank}</td></tr>` : ""}
        </table>
      </div>
      <p>Continue comme ça demain ! 🚀</p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="font-size: 12px; color: #94a3b8;">F2F OS — Field Fundraising Platform</p>
    </div>
  `
  return send(to, `${emoji} ${stats.validated} adhésions aujourd'hui — ${stats.revenue}€ générés`, html)
}

/**
 * Email manager : résumé quotidien équipe
 */
export async function sendManagerDailySummary(
  to: string,
  managerName: string,
  teamStats: {
    teamName: string
    totalValidated: number
    totalAdhesions: number
    revenue: number
    topPerformer: string
    alerts: string[]
  }
): Promise<EmailResult> {
  const conversion = teamStats.totalAdhesions > 0
    ? Math.round((teamStats.totalValidated / teamStats.totalAdhesions) * 100)
    : 0

  const alertsHtml = teamStats.alerts.length > 0
    ? `<div style="background: #fef2f2; border: 1px solid #fecaca; padding: 12px; border-radius: 8px; margin: 12px 0;">
        <p style="margin: 0 0 8px; font-weight: bold; color: #dc2626;">⚠️ Alertes</p>
        ${teamStats.alerts.map((a) => `<p style="margin: 4px 0; font-size: 14px;">• ${a}</p>`).join("")}
      </div>`
    : ""

  const html = `
    <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #1e40af;">📊 Résumé équipe — ${teamStats.teamName}</h2>
      <p>Bonjour <strong>${managerName}</strong>,</p>
      <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 16px 0;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0;">Adhésions validées</td>
            <td style="text-align: right; font-weight: bold; color: #16a34a;">${teamStats.totalValidated}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">Conversion</td>
            <td style="text-align: right; font-weight: bold;">${conversion}%</td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">Revenu généré</td>
            <td style="text-align: right; font-weight: bold; color: #2563eb;">${teamStats.revenue} €</td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">🏆 Meilleur recruteur</td>
            <td style="text-align: right; font-weight: bold;">${teamStats.topPerformer}</td>
          </tr>
        </table>
      </div>
      ${alertsHtml}
      <p><a href="${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/dashboard/team" style="color: #3b82f6;">Voir le détail →</a></p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="font-size: 12px; color: #94a3b8;">F2F OS — Field Fundraising Platform</p>
    </div>
  `
  return send(to, `📊 Résumé équipe — ${teamStats.totalValidated} adhésions, ${teamStats.revenue}€`, html)
}

/**
 * Email client ONG : rapport hebdomadaire
 */
export async function sendClientWeeklyReport(
  to: string,
  clientName: string,
  report: {
    campaignName: string
    weekAdhesions: number
    totalAdhesions: number
    attritionRate: number
    weekRevenue: number
    retentionJ30: number
  }
): Promise<EmailResult> {
  const html = `
    <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #1e40af;">📈 Rapport hebdomadaire — ${report.campaignName}</h2>
      <p>Bonjour <strong>${clientName}</strong>,</p>
      <p>Voici le résumé de la semaine écoulée :</p>
      <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 16px 0;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0;">Nouvelles adhésions</td>
            <td style="text-align: right; font-weight: bold; font-size: 18px; color: #16a34a; border-bottom: 1px solid #e2e8f0;">${report.weekAdhesions}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0;">Total adhésions actives</td>
            <td style="text-align: right; font-weight: bold; font-size: 18px; border-bottom: 1px solid #e2e8f0;">${report.totalAdhesions}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0;">Taux d'attrition</td>
            <td style="text-align: right; font-weight: bold; font-size: 18px; color: ${report.attritionRate > 15 ? "#dc2626" : "#16a34a"}; border-bottom: 1px solid #e2e8f0;">${report.attritionRate}%</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0;">Rétention J+30</td>
            <td style="text-align: right; font-weight: bold; font-size: 18px; border-bottom: 1px solid #e2e8f0;">${report.retentionJ30}%</td>
          </tr>
          <tr>
            <td style="padding: 10px 0;">Revenu mensuel projeté</td>
            <td style="text-align: right; font-weight: bold; font-size: 18px; color: #2563eb;">${report.weekRevenue} €</td>
          </tr>
        </table>
      </div>
      <p><a href="${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/dashboard/client/kpi" style="display: inline-block; padding: 12px 24px; background: #3b82f6; color: white; text-decoration: none; border-radius: 6px; font-weight: 500;">Voir le dashboard complet →</a></p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="font-size: 12px; color: #94a3b8;">F2F OS — Field Fundraising Platform<br/>Données conformes RGPD. <a href="${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/dashboard/client/audit" style="color: #94a3b8;">Audit conformité</a></p>
    </div>
  `
  return send(to, `📈 Rapport semaine — ${report.weekAdhesions} nouvelles adhésions`, html)
}

/**
 * Email alerte : attrition détectée
 */
export async function sendAttritionAlert(
  to: string,
  recipientName: string,
  alert: { donorName: string; checkpoint: string; campaignName: string; recruiterName: string }
): Promise<EmailResult> {
  const html = `
    <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #dc2626;">⚠️ Alerte attrition</h2>
      <p>Bonjour <strong>${recipientName}</strong>,</p>
      <div style="background: #fef2f2; border: 1px solid #fecaca; padding: 16px; border-radius: 8px; margin: 16px 0;">
        <p style="margin: 0;"><strong>Donateur :</strong> ${alert.donorName}</p>
        <p style="margin: 8px 0 0;"><strong>Checkpoint :</strong> ${alert.checkpoint}</p>
        <p style="margin: 8px 0 0;"><strong>Campagne :</strong> ${alert.campaignName}</p>
        <p style="margin: 8px 0 0;"><strong>Recruteur :</strong> ${alert.recruiterName}</p>
      </div>
      <p>Action recommandée : vérifier le statut du prélèvement et contacter le donateur si nécessaire.</p>
      <p><a href="${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/dashboard/alerts" style="color: #3b82f6;">Voir les alertes →</a></p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="font-size: 12px; color: #94a3b8;">F2F OS — Field Fundraising Platform</p>
    </div>
  `
  return send(to, `⚠️ Attrition ${alert.checkpoint} — ${alert.donorName}`, html)
}

export { send as sendRawEmail }
