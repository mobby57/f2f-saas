/**
 * Provider SMS — Twilio
 *
 * Documentation : https://www.twilio.com/docs/sms
 *
 * Configuration requise dans .env :
 *   TWILIO_ACCOUNT_SID=ACxxxxxxxx
 *   TWILIO_AUTH_TOKEN=xxxxxxxx
 *   TWILIO_PHONE_NUMBER=+33xxxxxxxxx
 *
 * Note: En France, utiliser un numéro au format +33 ou un alphanumeric sender ID.
 * Les sender IDs alphanumériques (ex: "VotreAsso") doivent être pré-enregistrés.
 */

interface SmsParams {
  to: string
  template: string
  data: Record<string, unknown>
}

interface SmsResult {
  success: boolean
  sid?: string
  error?: string
}

export class TwilioSmsProvider {
  private accountSid: string
  private authToken: string
  private fromNumber: string
  private baseUrl: string

  constructor() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID
    const authToken = process.env.TWILIO_AUTH_TOKEN
    const fromNumber = process.env.TWILIO_PHONE_NUMBER

    if (!accountSid || !authToken || !fromNumber) {
      throw new Error(
        "TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER must be configured"
      )
    }

    this.accountSid = accountSid
    this.authToken = authToken
    this.fromNumber = fromNumber
    this.baseUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}`
  }

  /**
   * Envoie un SMS via Twilio.
   */
  async send(params: SmsParams): Promise<SmsResult> {
    const body = this.renderTemplate(params.template, params.data)
    const to = this.formatPhoneNumber(params.to)

    if (!to) {
      return { success: false, error: "Invalid phone number" }
    }

    try {
      const formData = new URLSearchParams()
      formData.append("To", to)
      formData.append("From", this.fromNumber)
      formData.append("Body", body)

      const response = await fetch(`${this.baseUrl}/Messages.json`, {
        method: "POST",
        headers: {
          Authorization:
            "Basic " +
            Buffer.from(`${this.accountSid}:${this.authToken}`).toString("base64"),
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      })

      if (!response.ok) {
        const error = await response.json()
        console.error("[TWILIO] Send failed:", error)
        return {
          success: false,
          error: error.message ?? `HTTP ${response.status}`,
        }
      }

      const result = await response.json()
      return { success: true, sid: result.sid }
    } catch (error) {
      console.error("[TWILIO] Network error:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Network error",
      }
    }
  }

  /**
   * Rend le contenu SMS à partir du template et des données.
   * Les SMS sont limités à 160 caractères (ou 70 en Unicode).
   */
  private renderTemplate(
    template: string,
    data: Record<string, unknown>
  ): string {
    const firstName = (data.firstName as string) ?? ""
    const amount = data.amount ? `${data.amount}€` : ""
    const supportPhone = process.env.SUPPORT_PHONE ?? ""

    const templates: Record<string, string> = {
      "pre-debit-sms": `Bonjour ${firstName}, votre don de ${amount}/mois sera prélevé dans 2 jours. Pour toute question : ${supportPhone}`,

      "recovery-sms": `Bonjour ${firstName}, un souci avec votre prélèvement. Appelez-nous au ${supportPhone} ou répondez MODIFIER pour mettre à jour vos infos.`,

      "confirmation-sms": `${firstName}, merci pour votre engagement ! Votre don de ${amount}/mois est bien enregistré. À bientôt !`,
    }

    return templates[template] ?? `Bonjour ${firstName}, merci pour votre soutien !`
  }

  /**
   * Formate le numéro de téléphone au format international E.164.
   * Gère les numéros français (06, 07, +33).
   */
  private formatPhoneNumber(phone: string): string | null {
    // Nettoyer le numéro
    const cleaned = phone.replace(/[\s.\-()]/g, "")

    // Si déjà au format international
    if (cleaned.startsWith("+")) {
      return cleaned.length >= 10 ? cleaned : null
    }

    // Format français 06/07
    if (cleaned.startsWith("0") && cleaned.length === 10) {
      return "+33" + cleaned.slice(1)
    }

    // Format 33 sans +
    if (cleaned.startsWith("33") && cleaned.length === 11) {
      return "+" + cleaned
    }

    return null
  }
}

// Singleton
let twilioInstance: TwilioSmsProvider | null = null

export function getSmsProvider(): TwilioSmsProvider {
  if (!twilioInstance) {
    twilioInstance = new TwilioSmsProvider()
  }
  return twilioInstance
}
