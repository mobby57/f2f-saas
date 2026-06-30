/**
 * Templates email HTML pour l'onboarding donateur.
 *
 * Design responsive, compatible Gmail/Outlook/Apple Mail.
 * Variables disponibles : {{firstName}}, {{lastName}}, {{amount}},
 * {{debitDate}}, {{campaignName}}, {{supportEmail}}, {{supportPhone}}
 *
 * Pour Brevo : ces templates sont uploadés dans le dashboard
 * Marketing > Templates transactionnels. Les variables sont au format
 * {{ params.firstName }}.
 */

export interface TemplateData {
  firstName: string
  lastName?: string
  amount?: number
  debitDate?: string
  campaignName?: string
  supportEmail?: string
  supportPhone?: string
  donorPortalUrl?: string
  unsubscribeUrl?: string
}

const BASE_STYLES = `
  body { margin: 0; padding: 0; background-color: #f6f9fc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
  .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
  .header { background: linear-gradient(135deg, #1a365d 0%, #2563eb 100%); padding: 32px 24px; text-align: center; }
  .header h1 { color: #ffffff; margin: 0; font-size: 22px; font-weight: 600; }
  .header p { color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px; }
  .body { padding: 32px 24px; color: #334155; line-height: 1.6; }
  .body h2 { color: #1e293b; font-size: 20px; margin: 0 0 16px; }
  .body p { margin: 0 0 12px; font-size: 15px; }
  .highlight-box { background: #eff6ff; border-left: 4px solid #2563eb; padding: 16px; border-radius: 4px; margin: 20px 0; }
  .highlight-box strong { color: #1e40af; }
  .cta-button { display: inline-block; background: #2563eb; color: #ffffff !important; padding: 12px 28px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 15px; margin: 16px 0; }
  .footer { background: #f8fafc; padding: 24px; border-top: 1px solid #e2e8f0; text-align: center; }
  .footer p { color: #94a3b8; font-size: 12px; margin: 4px 0; }
  .impact-card { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 16px; margin: 16px 0; text-align: center; }
  .impact-card .number { font-size: 28px; font-weight: 700; color: #15803d; }
  .warning-box { background: #fffbeb; border-left: 4px solid #f59e0b; padding: 16px; border-radius: 4px; margin: 20px 0; }
`

function wrapTemplate(content: string, preheader: string = ""): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Message</title>
  <style>${BASE_STYLES}</style>
</head>
<body>
  ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;">${preheader}</div>` : ""}
  <div style="padding: 20px;">
    <div class="container">
      ${content}
    </div>
  </div>
</body>
</html>`
}

// ─── TEMPLATE 1 : CONFIRMATION D'ADHÉSION ────────────────────────────────

export function confirmationAdhesion(data: TemplateData): string {
  return wrapTemplate(
    `
    <div class="header">
      <h1>Merci pour votre engagement ! 🎉</h1>
      <p>Votre adhésion est confirmée</p>
    </div>
    <div class="body">
      <h2>Bonjour ${data.firstName},</h2>
      <p>Nous sommes ravis de vous compter parmi nos soutiens. Votre engagement fait une différence concrète.</p>
      
      <div class="highlight-box">
        <p><strong>Récapitulatif :</strong></p>
        <p>💰 Montant mensuel : <strong>${data.amount} €/mois</strong></p>
        ${data.debitDate ? `<p>📅 Premier prélèvement prévu le : <strong>${data.debitDate}</strong></p>` : ""}
        ${data.campaignName ? `<p>🎯 Campagne : <strong>${data.campaignName}</strong></p>` : ""}
      </div>

      <p>Notre équipe vous contactera dans les prochains jours pour vous souhaiter la bienvenue et répondre à vos éventuelles questions.</p>

      <p><strong>Vos droits :</strong></p>
      <p>Vous pouvez à tout moment modifier le montant de votre don, changer la date de prélèvement, ou suspendre votre engagement en nous contactant.</p>

      ${data.supportEmail ? `<p>📧 Contact : <a href="mailto:${data.supportEmail}">${data.supportEmail}</a></p>` : ""}
      ${data.supportPhone ? `<p>📞 Téléphone : ${data.supportPhone}</p>` : ""}
    </div>
    <div class="footer">
      <p>Cet email confirme votre engagement. Conservez-le pour vos archives.</p>
      <p>© ${new Date().getFullYear()} — Tous droits réservés</p>
    </div>
    `,
    `Merci ${data.firstName} ! Votre don de ${data.amount}€/mois est confirmé.`
  )
}

// ─── TEMPLATE 2 : KIT DE BIENVENUE ──────────────────────────────────────

export function welcomeKit(data: TemplateData): string {
  return wrapTemplate(
    `
    <div class="header">
      <h1>Bienvenue dans notre communauté !</h1>
      <p>Découvrez l'impact de votre générosité</p>
    </div>
    <div class="body">
      <h2>${data.firstName}, vous faites la différence</h2>
      
      <p>Grâce à votre don mensuel de <strong>${data.amount} €</strong>, voici ce que nous pouvons accomplir ensemble :</p>

      <div class="impact-card">
        <div class="number">${data.amount} €</div>
        <p style="margin:8px 0 0;color:#166534;">Chaque mois, votre don transforme des vies</p>
      </div>

      <p><strong>Ce que vous recevrez :</strong></p>
      <ul style="padding-left: 20px;">
        <li>📊 Un rapport d'impact mensuel</li>
        <li>📰 Des nouvelles du terrain</li>
        <li>🙏 Des témoignages des bénéficiaires</li>
        <li>📋 Votre reçu fiscal annuel</li>
      </ul>

      <p><strong>Votre espace donateur :</strong></p>
      <p>Vous pouvez à tout moment consulter vos informations, modifier votre don ou télécharger vos reçus fiscaux.</p>

      ${data.donorPortalUrl ? `<a href="${data.donorPortalUrl}" class="cta-button">Accéder à mon espace</a>` : ""}

      <p style="margin-top: 24px;">Une question ? Notre équipe est disponible et se fera un plaisir de vous aider.</p>
    </div>
    <div class="footer">
      <p>Vous recevez cet email car vous êtes donateur régulier.</p>
      <p>© ${new Date().getFullYear()} — Tous droits réservés</p>
    </div>
    `,
    `${data.firstName}, découvrez l'impact de votre don de ${data.amount}€/mois`
  )
}

// ─── TEMPLATE 3 : RAPPEL PRÉ-PRÉLÈVEMENT ────────────────────────────────

export function preDebitReminder(data: TemplateData): string {
  return wrapTemplate(
    `
    <div class="header">
      <h1>Votre prélèvement arrive bientôt</h1>
      <p>Information sur votre prochain don</p>
    </div>
    <div class="body">
      <h2>Bonjour ${data.firstName},</h2>
      
      <p>Pour une transparence totale, nous vous informons que votre prélèvement mensuel sera effectué prochainement.</p>

      <div class="highlight-box">
        <p>💰 Montant : <strong>${data.amount} €</strong></p>
        ${data.debitDate ? `<p>📅 Date de prélèvement : <strong>${data.debitDate}</strong></p>` : ""}
      </div>

      <p><strong>Besoin de modifier quelque chose ?</strong></p>
      <p>Vous pouvez à tout moment :</p>
      <ul style="padding-left: 20px;">
        <li>Modifier le montant de votre don</li>
        <li>Changer la date de prélèvement</li>
        <li>Mettre à jour vos coordonnées bancaires</li>
        <li>Suspendre temporairement votre engagement</li>
      </ul>

      ${data.donorPortalUrl ? `<a href="${data.donorPortalUrl}" class="cta-button">Gérer mon don</a>` : ""}

      <p style="color: #64748b; font-size: 13px; margin-top: 24px;">
        Si tout est en ordre, vous n'avez rien à faire. Merci pour votre soutien continu !
      </p>
    </div>
    <div class="footer">
      <p>Ce rappel est envoyé avant chaque prélèvement par souci de transparence.</p>
      <p>© ${new Date().getFullYear()} — Tous droits réservés</p>
    </div>
    `,
    `Rappel : prélèvement de ${data.amount}€ prévu ${data.debitDate ?? "prochainement"}`
  )
}

// ─── TEMPLATE 4 : REMERCIEMENT POST 1ER PRÉLÈVEMENT ─────────────────────

export function firstDebitThanks(data: TemplateData): string {
  return wrapTemplate(
    `
    <div class="header">
      <h1>Merci ! Votre premier don est arrivé 🎉</h1>
      <p>Vous êtes officiellement donateur actif</p>
    </div>
    <div class="body">
      <h2>${data.firstName}, c'est fait !</h2>
      
      <p>Votre premier prélèvement de <strong>${data.amount} €</strong> a été effectué avec succès. Votre générosité est maintenant en action.</p>

      <div class="impact-card">
        <div class="number">✓</div>
        <p style="margin:8px 0 0;color:#166534;">Premier don confirmé — Bienvenue parmi les acteurs du changement !</p>
      </div>

      <p>Nous vous tiendrons informé(e) de l'impact concret de votre don dans les prochaines semaines.</p>

      <p><strong>Le saviez-vous ?</strong></p>
      <p>Votre don est déductible des impôts à hauteur de 66% (dans la limite de 20% du revenu imposable). Votre reçu fiscal sera disponible en début d'année prochaine.</p>

      <p style="margin-top: 24px;">Merci du fond du cœur. 💙</p>
    </div>
    <div class="footer">
      <p>Vous recevez cet email suite à votre premier prélèvement.</p>
      <p>© ${new Date().getFullYear()} — Tous droits réservés</p>
    </div>
    `,
    `${data.firstName}, votre premier don de ${data.amount}€ a bien été reçu !`
  )
}

// ─── TEMPLATE 5 : ÉCHEC DE PRÉLÈVEMENT (TON DOUX) ───────────────────────

export function debitFailedSoft(data: TemplateData): string {
  return wrapTemplate(
    `
    <div class="header" style="background: linear-gradient(135deg, #92400e 0%, #d97706 100%);">
      <h1>Un petit souci avec votre prélèvement</h1>
      <p>Pas d'inquiétude, on s'en occupe</p>
    </div>
    <div class="body">
      <h2>Bonjour ${data.firstName},</h2>
      
      <p>Nous n'avons pas réussi à effectuer votre prélèvement de <strong>${data.amount} €</strong>. Ce genre de situation arrive et se résout facilement.</p>

      <div class="warning-box">
        <p><strong>Causes possibles :</strong></p>
        <ul style="padding-left: 20px; margin: 8px 0 0;">
          <li>Solde insuffisant temporairement</li>
          <li>Coordonnées bancaires à mettre à jour</li>
          <li>Opposition technique de la banque</li>
        </ul>
      </div>

      <p><strong>Que faire ?</strong></p>
      <p>Le plus simple est de vérifier le solde de votre compte. Nous retenterons le prélèvement dans quelques jours.</p>

      <p>Si vous souhaitez mettre à jour vos coordonnées bancaires ou avez besoin d'aide, n'hésitez pas à nous contacter :</p>

      ${data.supportEmail ? `<p>📧 <a href="mailto:${data.supportEmail}">${data.supportEmail}</a></p>` : ""}
      ${data.supportPhone ? `<p>📞 ${data.supportPhone}</p>` : ""}

      ${data.donorPortalUrl ? `<a href="${data.donorPortalUrl}" class="cta-button" style="background:#d97706;">Mettre à jour mes infos</a>` : ""}

      <p style="color: #64748b; font-size: 13px; margin-top: 24px;">
        Votre engagement reste précieux pour nous. Nous vous accompagnons pour résoudre ce souci rapidement.
      </p>
    </div>
    <div class="footer">
      <p>Ce message est envoyé suite à un échec de prélèvement.</p>
      <p>© ${new Date().getFullYear()} — Tous droits réservés</p>
    </div>
    `,
    `${data.firstName}, un souci avec votre prélèvement — voici comment le résoudre`
  )
}

// ─── TEMPLATE 6 : PREMIER RAPPORT D'IMPACT ──────────────────────────────

export function firstImpactReport(data: TemplateData): string {
  return wrapTemplate(
    `
    <div class="header" style="background: linear-gradient(135deg, #065f46 0%, #10b981 100%);">
      <h1>Votre impact ce mois-ci 🌍</h1>
      <p>Ce que votre don a rendu possible</p>
    </div>
    <div class="body">
      <h2>${data.firstName}, voici ce que vous avez accompli</h2>
      
      <p>Grâce à votre don mensuel de <strong>${data.amount} €</strong>, voici les résultats concrets de ce mois :</p>

      <div class="impact-card">
        <div class="number">${data.amount} €</div>
        <p style="margin:8px 0 0;color:#166534;">Votre contribution mensuelle en action</p>
      </div>

      <p><strong>Sur le terrain :</strong></p>
      <ul style="padding-left: 20px;">
        <li>🏫 Des programmes éducatifs soutenus</li>
        <li>🍽️ Des repas distribués aux plus vulnérables</li>
        <li>🏥 Un accès aux soins facilité</li>
        <li>🌱 Des projets de développement lancés</li>
      </ul>

      <p><em>Note : Ce rapport sera personnalisé avec les résultats réels de votre campagne dans les prochaines éditions.</em></p>

      <p style="margin-top: 24px;"><strong>Partagez votre engagement !</strong></p>
      <p>Parlez de nous autour de vous. Chaque nouveau donateur multiplie notre impact.</p>

      <p>Merci infiniment pour votre fidélité. 💚</p>
    </div>
    <div class="footer">
      <p>Vous recevez ce rapport car vous êtes donateur actif.</p>
      <p>© ${new Date().getFullYear()} — Tous droits réservés</p>
    </div>
    `,
    `${data.firstName}, découvrez l'impact de votre don de ${data.amount}€ ce mois-ci`
  )
}

// ─── REGISTRY ────────────────────────────────────────────────────────────

export const EMAIL_TEMPLATES: Record<
  string,
  (data: TemplateData) => string
> = {
  "confirmation-adhesion": confirmationAdhesion,
  "confirmation-adhesion-express": confirmationAdhesion,
  "welcome-kit": welcomeKit,
  "welcome-kit-express": welcomeKit,
  "pre-debit-reminder": preDebitReminder,
  "first-debit-thanks": firstDebitThanks,
  "debit-failed-soft": debitFailedSoft,
  "first-impact-report": firstImpactReport,
}

/**
 * Rend un template HTML à partir de son nom et des données.
 */
export function renderEmailTemplate(
  templateName: string,
  data: TemplateData
): string | null {
  const renderer = EMAIL_TEMPLATES[templateName]
  if (!renderer) return null
  return renderer(data)
}
