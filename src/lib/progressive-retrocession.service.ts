/**
 * Progressive Retrocession Service
 * 
 * Référence : Livre Blanc §4 — Grille de rétrocession progressive
 * 
 * Le montant rétrocédé au partenaire dépend de son volume mensuel :
 * 
 * | Palier | Volume/mois | Rétrocession/adhésion |
 * |--------|-------------|----------------------|
 * | Starter | < 50 PA | 220€ |
 * | Standard | 50-150 PA | 230€ |
 * | Performance | 150-300 PA | 238€ |
 * | Excellence | > 300 PA | 245€ |
 * 
 * Calculé automatiquement chaque mois par le cron de facturation.
 */

export type RetrocessionTier = "STARTER" | "STANDARD" | "PERFORMANCE" | "EXCELLENCE"

export interface RetrocessionResult {
  organizationId: string
  monthlyVolume: number
  tier: RetrocessionTier
  ratePerAdhesion: number
  previousTier?: RetrocessionTier
  tierChanged: boolean
}

const TIERS: { tier: RetrocessionTier; minVolume: number; rate: number }[] = [
  { tier: "EXCELLENCE", minVolume: 300, rate: 245 },
  { tier: "PERFORMANCE", minVolume: 150, rate: 238 },
  { tier: "STANDARD", minVolume: 50, rate: 230 },
  { tier: "STARTER", minVolume: 0, rate: 220 },
]

/**
 * Déterminer le palier de rétrocession en fonction du volume mensuel
 */
export function calculateRetrocessionTier(
  monthlyVolume: number,
  tiers: { tier: RetrocessionTier; minVolume: number; rate: number }[] = TIERS
): { tier: RetrocessionTier; rate: number } {
  for (const t of tiers) {
    if (monthlyVolume >= t.minVolume) {
      return { tier: t.tier, rate: t.rate }
    }
  }
  return { tier: "STARTER", rate: 220 }
}

/**
 * Calculer la rétrocession totale pour un partenaire sur un mois
 */
export function calculateMonthlyRetrocession(
  monthlyVolume: number,
  pricePerAdhesion = 260,
  tiers?: { tier: RetrocessionTier; minVolume: number; rate: number }[]
): {
  tier: RetrocessionTier
  rate: number
  totalRetrocession: number
  msMargin: number
  pricePerAdhesion: number
} {
  const { tier, rate } = calculateRetrocessionTier(monthlyVolume, tiers)
  const totalRetrocession = monthlyVolume * rate
  const msMargin = monthlyVolume * (pricePerAdhesion - rate)

  return {
    tier,
    rate,
    totalRetrocession,
    msMargin,
    pricePerAdhesion,
  }
}

/**
 * Charger les paliers depuis les paramètres plateforme (fallback sur constantes).
 */
export async function getRetrocessionTiers() {
  const { getPricingSettings } = await import("./settings.service")
  const pricing = await getPricingSettings()
  return pricing.tiers
}
