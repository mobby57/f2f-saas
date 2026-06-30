/**
 * Provider Email — Brevo (ex-Sendinblue)
 *
 * Documentation API : https://developers.brevo.com/
 * SDK : @getbrevo/brevo (npm)
 *
 * Configuration requise dans .env :
 *   BREVO_API_KEY=xkeysib-xxxx
 *   BREVO_SENDER_EMAIL=dons@votreassociation.fr
 *   BREVO_SENDER_NAME=Votre Association
 */

interface EmailParams {
  to: string
  template: string
  data: Record<string, unknown>
  subject?: string
}

interface EmailResult {
  success: boolean
  messageId?: string
  error?: string
}

// Mapping des templates internes vers les IDs Brevo
// À configurer dans le dashboard Brevo (Marketing > Templates transactionnels)
const BREVO_TEMPLATE_IDS: Record<string, number> = {
  "confirmation-adhesion": 1,
  "welcome-kit": 2,
  "pre-debit-reminder": 3,
  "pre-debit-sms": 4,
  "first-debit-thanks": 5,
  "debit-failed-soft": 6,
  "recovery-sms": 7,
  "first-impact-report": 8,
  "confirmation-adhesion-express": 9,
  "welcome-kit-express": 10,
}

export class BrevoEmailProvider {
  private apiKey: string
  private senderEmail: string
  private senderName: string
  private baseUrl = "https://api.brevo.com/v3"

  constructor() {
    const apiKey = process.env.BREVO_API_KEY
    if (!apiKey) {
      throw new Error("BREVO_API_KEY is not configured")
    }
    this.apiKey = apiKey
    this.senderEmail = process.env.BREVO_SENDER_EMAIL ?? "noreply@example.com"
    this.senderName = process.env.BREVO_SENDER_NAME ?? "F2F Manager"
  }

  /**
   * Envoie un email transactionnel via Brevo.
   */
  async send(params: EmailParams): Promise<EmailResult> {
    const templateId = BREVO_TEMPLATE_IDS[params.template]

    if (templateId) {
      return this.sendWithTemplate(params, templateId)
    }

    // Fallback : envoi avec contenu dynamique (sans template Brevo)
    return this.sendRaw(params)
  }

  /**
   * Envoi via template Brevo (recommandé).
   * Les variables {{ params.firstName }}, {{ params.amount }} etc.
   * sont substituées côté Brevo.
   */
  private async sendWithTemplate(
    params: EmailParams,
    templateId: number
  ): Promise<EmailResult> {
    try {
      const response = await fetch(`${this.baseUrl}/smtp/email`, {
        method: "POST",
        headers: {
          "api-key": this.apiKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          to: [{ email: params.to }],
          templateId,
          params: params.data,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        console.error("[BREVO] Template send failed:", error)
        return { success: false, error: error.message ?? "Send failed" }
      }

      const result = await response.json()
      return { success: true, messageId: result.messageId }
    } catch (error) {
      console.error("[BREVO] Network error:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Network error",
      }
    }
  }

  /**
   * Envoi brut (sans template Brevo, contenu HTML inline).
   * Utilisé en fallback ou pour les emails non templatés.
   */
  private async sendRaw(params: EmailParams): Promise<EmailResult> {
    const htmlContent = this.renderFallbackHtml(params.template, params.data)

    try {
      const response = await fetch(`${this.baseUrl}/smtp/email`, {
        method: "POST",
        headers: {
          "api-key": this.apiKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          sender: { email: this.senderEmail, name: this.senderName },
          to: [{ email: params.to }],
          subject: params.subject ?? this.getDefaultSubject(params.template),
          htmlContent,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        console.error("[BREVO] Raw send failed:", error)
        return { success: false, error: error.message ?? "Send failed" }
      }

      const result = await response.json()
      return { success: true, messageId: result.messageId }
    } catch (error) {
      console.error("[BREVO] Network error:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Network error",
      }
    }
  }

  /**
   * HTML de fallback quand pas de template Brevo configuré.
   */
  private renderFallbackHtml(
    template: string,
    data: Record<string, unknown>
  ): string {
    const firstName = (data.firstName as string) ?? "Donateur"
    const amount = data.amount ? `${data.amount} €` : ""

    const templates: Record<string, string> = {
      "confirmation-adhesion": `
        <h2>Merci pour votre engagement, ${firstName} !</h2>
        <p>Votre adhésion de <strong>${amount}/mois</strong> a bien été enregistrée.</p>
        <p>Nous vous confirmerons la date de votre premier prélèvement prochainement.</p>
        <p>En cas de question, n'hésitez pas à nous contacter.</p>
      `,
      "welcome-kit": `
        <h2>Bienvenue dans notre communauté, ${firstName} !</h2>
        <p>Grâce à votre don mensuel de <strong>${amount}</strong>, voici l'impact concret que vous rendez possible :</p>
        <ul>
          <li>🌍 Chaque euro compte et transforme des vies</li>
          <li>📊 Vous recevrez régulièrement des nouvelles du terrain</li>
          <li>💬 Notre équipe est disponible pour toute question</li>
        </ul>
      `,
      "pre-debit-reminder": `
        <h2>Rappel : votre prélèvement arrive bientôt</h2>
        <p>Bonjour ${firstName},</p>
        <p>Votre prélèvement de <strong>${amount}</strong> sera effectué dans les prochains jours.</p>
        <p>Si vous souhaitez modifier vos coordonnées bancaires ou le montant, contactez-nous.</p>
      `,
      "first-debit-thanks": `
        <h2>Merci ${firstName} ! Votre premier don est bien arrivé 🎉</h2>
        <p>Votre prélèvement de <strong>${amount}</strong> a été effectué avec succès.</p>
        <p>Vous faites désormais partie de nos donateurs actifs. Nous sommes reconnaissants de votre générosité.</p>
      `,
      "debit-failed-soft": `
        <h2>Un petit souci avec votre prélèvement</h2>
        <p>Bonjour ${firstName},</p>
        <p>Nous n'avons pas réussi à effectuer votre prélèvement ce mois-ci.</p>
        <p>Pas d'inquiétude, cela arrive ! Vous pouvez :</p>
        <ul>
          <li>Vérifier le solde de votre compte</li>
          <li>Nous contacter pour mettre à jour vos coordonnées bancaires</li>
        </ul>
        <p>Nous retenterons le prélèvement prochainement.</p>
      `,
      "first-impact-report": `
        <h2>Voici ce que votre don a permis ce mois-ci, ${firstName}</h2>
        <p>Grâce à votre générosité de <strong>${amount}/mois</strong>, voici les résultats concrets :</p>
        <p><em>[Ce contenu sera personnalisé par campagne]</em></p>
        <p>Merci de faire la différence au quotidien.</p>
      `,
    }

    const body =
      templates[template] ??
      `<p>Bonjour ${firstName}, merci pour votre soutien !</p>`

    return `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
        ${body}
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="font-size: 12px; color: #999;">
          Cet email vous a été envoyé car vous êtes donateur.
          Pour toute question, répondez directement à cet email.
        </p>
      </body>
      </html>
    `
  }

  private getDefaultSubject(template: string): string {
    const subjects: Record<string, string> = {
      "confirmation-adhesion": "Merci pour votre engagement !",
      "welcome-kit": "Bienvenue — Découvrez votre impact",
      "pre-debit-reminder": "Rappel : votre prélèvement arrive bientôt",
      "first-debit-thanks": "Merci ! Votre premier don est arrivé",
      "debit-failed-soft": "Un souci avec votre prélèvement",
      "first-impact-report": "Votre impact ce mois-ci",
    }
    return subjects[template] ?? "Information importante"
  }
}

// Singleton
let brevoInstance: BrevoEmailProvider | null = null

export function getEmailProvider(): BrevoEmailProvider {
  if (!brevoInstance) {
    brevoInstance = new BrevoEmailProvider()
  }
  return brevoInstance
}
