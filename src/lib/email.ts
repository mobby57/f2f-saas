/**
 * Email notification service.
 * Uses a pluggable transport pattern — swap the transport for production (Resend, SendGrid, etc.)
 */

interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
  attachments?: Array<{ filename: string; content: string }>
}

interface EmailTransport {
  send(options: EmailOptions): Promise<{ success: boolean; messageId?: string }>
}

/**
 * Console transport (development) — just logs emails.
 */
class ConsoleTransport implements EmailTransport {
  async send(options: EmailOptions) {
    console.log(`📧 [EMAIL] To: ${options.to} | Subject: ${options.subject}`)
    console.log(`   Body: ${options.text || options.html.slice(0, 100)}...`)
    return { success: true, messageId: `dev-${Date.now()}` }
  }
}

/**
 * HTTP transport — sends via API (Resend, SendGrid, etc.)
 * Configure via EMAIL_API_KEY and EMAIL_API_URL env vars.
 */
class HTTPTransport implements EmailTransport {
  async send(options: EmailOptions) {
    const apiKey = process.env.EMAIL_API_KEY
    const apiUrl = process.env.EMAIL_API_URL || "https://api.resend.com/emails"

    if (!apiKey) {
      console.warn("⚠️ EMAIL_API_KEY not set, falling back to console")
      return new ConsoleTransport().send(options)
    }

    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "F2F Manager <noreply@f2f-manager.fr>",
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
        attachments: options.attachments,
      }),
    })

    if (!res.ok) {
      const error = await res.text()
      console.error(`❌ Email send failed: ${error}`)
      return { success: false }
    }

    const data = await res.json()
    return { success: true, messageId: data.id }
  }
}

// Use HTTP in production, console in dev
const transport: EmailTransport =
  process.env.NODE_ENV === "production" ? new HTTPTransport() : new ConsoleTransport()

// ─── PUBLIC API ────────────────────────────────────────────────────────────────

export async function sendEmail(options: EmailOptions) {
  return transport.send(options)
}

// ─── TEMPLATES ─────────────────────────────────────────────────────────────────

export function welcomeEmail(name: string) {
  return {
    subject: "Bienvenue sur F2F Manager",
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #1a1a2e;">Bienvenue, ${name} 👋</h1>
        <p>Votre compte F2F Manager est maintenant actif.</p>
        <p>Connectez-vous pour commencer à piloter vos campagnes :</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/login"
           style="display: inline-block; padding: 12px 24px; background: #2563eb; color: white; border-radius: 8px; text-decoration: none;">
          Accéder à la plateforme
        </a>
        <p style="color: #666; margin-top: 24px; font-size: 14px;">
          L'équipe F2F Manager
        </p>
      </div>
    `,
    text: `Bienvenue ${name} ! Connectez-vous sur ${process.env.NEXT_PUBLIC_APP_URL}/login`,
  }
}

export function adhesionAlertEmail(recruiterName: string, donorName: string, campaign: string) {
  return {
    subject: `⚠️ Alerte attrition — ${donorName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">⚠️ Alerte attrition</h2>
        <p>L'adhésion de <strong>${donorName}</strong> sur la campagne <strong>${campaign}</strong> est en risque.</p>
        <p>Recruteur : ${recruiterName}</p>
        <p>Action recommandée : vérifier la situation et contacter le donateur si nécessaire.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/quality"
           style="display: inline-block; padding: 12px 24px; background: #2563eb; color: white; border-radius: 8px; text-decoration: none;">
          Voir le Quality Engine
        </a>
      </div>
    `,
    text: `Alerte attrition pour ${donorName} (campagne ${campaign}). Recruteur: ${recruiterName}.`,
  }
}

export function invoiceReadyEmail(orgName: string, invoiceNumber: string, total: number) {
  return {
    subject: `📄 Facture ${invoiceNumber} disponible`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>📄 Nouvelle facture</h2>
        <p>La facture <strong>${invoiceNumber}</strong> pour <strong>${orgName}</strong> est prête.</p>
        <p>Montant : <strong>${total.toLocaleString("fr-FR")} € HT</strong></p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/invoices"
           style="display: inline-block; padding: 12px 24px; background: #2563eb; color: white; border-radius: 8px; text-decoration: none;">
          Voir la facture
        </a>
      </div>
    `,
    text: `Facture ${invoiceNumber} pour ${orgName} — ${total} € HT`,
  }
}

export function weeklyReportEmail(
  managerName: string,
  stats: { adhesions: number; quality: number; revenue: number }
) {
  return {
    subject: `📊 Rapport hebdomadaire — ${stats.adhesions} adhésions`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>📊 Rapport de la semaine</h2>
        <p>Bonjour ${managerName},</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <tr style="border-bottom: 1px solid #eee;">
            <td style="padding: 8px;">Adhésions validées</td>
            <td style="padding: 8px; font-weight: bold; text-align: right;">${stats.adhesions}</td>
          </tr>
          <tr style="border-bottom: 1px solid #eee;">
            <td style="padding: 8px;">Score qualité moyen</td>
            <td style="padding: 8px; font-weight: bold; text-align: right;">${(stats.quality * 100).toFixed(0)}%</td>
          </tr>
          <tr>
            <td style="padding: 8px;">CA généré</td>
            <td style="padding: 8px; font-weight: bold; text-align: right;">${stats.revenue.toLocaleString("fr-FR")} €</td>
          </tr>
        </table>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard"
           style="display: inline-block; padding: 12px 24px; background: #2563eb; color: white; border-radius: 8px; text-decoration: none;">
          Voir le dashboard
        </a>
      </div>
    `,
    text: `Rapport semaine: ${stats.adhesions} adhésions, qualité ${(stats.quality * 100).toFixed(0)}%, CA ${stats.revenue}€`,
  }
}

// ─── CRON EMAIL FUNCTIONS (used by /api/cron/* routes) ─────────────────────────

export async function sendDailyPerformance(to: string, recruiterName: string, stats: { adhesions?: number; validated: number; total?: number; revenue?: number }) {
  const adhesionCount = stats.adhesions ?? stats.total ?? 0
  return sendEmail({
    to,
    subject: `📈 Performance du jour — ${stats.validated} validées`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Bonjour ${recruiterName} 👋</h2>
        <p>Voici vos résultats du jour :</p>
        <ul>
          <li>Adhésions créées : <strong>${adhesionCount}</strong></li>
          <li>Adhésions validées : <strong>${stats.validated}</strong></li>
          ${stats.revenue ? `<li>CA généré : <strong>${stats.revenue} €</strong></li>` : ""}
        </ul>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/my-day"
           style="display: inline-block; padding: 12px 24px; background: #2563eb; color: white; border-radius: 8px; text-decoration: none;">
          Voir ma journée
        </a>
      </div>
    `,
    text: `Performance du jour: ${adhesionCount} créées, ${stats.validated} validées.`,
  })
}

export async function sendManagerDailySummary(to: string, managerName: string, teamStats: Record<string, unknown> & { totalAdhesions: number; totalValidated: number; topRecruiter?: string }) {
  return sendEmail({
    to,
    subject: `📊 Résumé équipe — ${teamStats.totalValidated} validées`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Résumé équipe — ${managerName}</h2>
        <p>Total adhésions : <strong>${teamStats.totalAdhesions}</strong></p>
        <p>Validées : <strong>${teamStats.totalValidated}</strong></p>
        <p>Meilleur recruteur : <strong>${teamStats.topRecruiter}</strong></p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/teams"
           style="display: inline-block; padding: 12px 24px; background: #2563eb; color: white; border-radius: 8px; text-decoration: none;">
          Voir les équipes
        </a>
      </div>
    `,
    text: `Résumé équipe: ${teamStats.totalAdhesions} adhésions, ${teamStats.totalValidated} validées, top: ${teamStats.topRecruiter}`,
  })
}

export async function sendClientWeeklyReport(to: string, clientName: string, report: Record<string, unknown> & { campaign?: string; campaignName?: string; adhesions?: number; weekAdhesions?: number; quality?: number; revenue?: number }) {
  const campaignLabel = (report.campaign || report.campaignName || "Campagne") as string
  const adhesionCount = (report.adhesions ?? report.weekAdhesions ?? 0) as number
  const quality = (report.quality ?? 0) as number
  const revenue = (report.revenue ?? 0) as number

  return sendEmail({
    to,
    subject: `📊 Rapport hebdomadaire — ${campaignLabel}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Rapport hebdomadaire</h2>
        <p>Bonjour ${clientName},</p>
        <p>Campagne : <strong>${campaignLabel}</strong></p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <tr style="border-bottom: 1px solid #eee;">
            <td style="padding: 8px;">Adhésions cette semaine</td>
            <td style="padding: 8px; font-weight: bold; text-align: right;">${adhesionCount}</td>
          </tr>
          <tr style="border-bottom: 1px solid #eee;">
            <td style="padding: 8px;">Score qualité</td>
            <td style="padding: 8px; font-weight: bold; text-align: right;">${(quality * 100).toFixed(0)}%</td>
          </tr>
          <tr>
            <td style="padding: 8px;">Valeur générée</td>
            <td style="padding: 8px; font-weight: bold; text-align: right;">${revenue.toLocaleString("fr-FR")} €</td>
          </tr>
        </table>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/client/kpi"
           style="display: inline-block; padding: 12px 24px; background: #2563eb; color: white; border-radius: 8px; text-decoration: none;">
          Voir le portail client
        </a>
      </div>
    `,
    text: `Rapport ${campaignLabel}: ${adhesionCount} adhésions, qualité ${(quality * 100).toFixed(0)}%, ${revenue}€`,
  })
}

export async function sendMissionReminder(to: string, recruiterName: string, dateOrMission: string | { date: string; location: string; campaign: string }, location?: string, campaign?: string) {
  const missionData = typeof dateOrMission === "string"
    ? { date: dateOrMission, location: location || "", campaign: campaign || "" }
    : dateOrMission

  return sendEmail({
    to,
    subject: `📍 Rappel mission — ${missionData.location}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Rappel de mission</h2>
        <p>Bonjour ${recruiterName},</p>
        <p>Vous avez une mission prévue :</p>
        <div style="background: #f8f9fa; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <p><strong>📅 Date :</strong> ${missionData.date}</p>
          <p><strong>📍 Lieu :</strong> ${missionData.location}</p>
          <p><strong>🎯 Campagne :</strong> ${missionData.campaign}</p>
        </div>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/my-missions"
           style="display: inline-block; padding: 12px 24px; background: #2563eb; color: white; border-radius: 8px; text-decoration: none;">
          Voir mes missions
        </a>
      </div>
    `,
    text: `Rappel mission: ${missionData.date} à ${missionData.location} (${missionData.campaign})`,
  })
}
