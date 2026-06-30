/**
 * F2F SaaS Pricing Engine
 *
 * Modèle de tarification hybride :
 * 1. Abonnement mensuel (plateforme)
 * 2. Commission par adhésion validée
 * 3. Modules optionnels
 */

export interface PricingPlan {
  id: string
  name: string
  description: string
  monthlyFee: number // €/mois
  commissionPerAdhesion: number // €/adhésion validée
  maxUsers: number
  maxCampaigns: number
  features: string[]
}

export interface PricingSimulation {
  plan: PricingPlan
  monthlyAdhesions: number
  months: number
  totalRevenueSaaS: number
  totalRevenueCommissions: number
  totalRevenue: number
  avgMonthlyRevenue: number
  ltv12Months: number
}

// ─── PLANS ──────────────────────────────────────────────────────────────────────

export const PLANS: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Pour les petites agences (1-2 campagnes)",
    monthlyFee: 199,
    commissionPerAdhesion: 5,
    maxUsers: 10,
    maxCampaigns: 2,
    features: [
      "Dashboard temps réel",
      "Suivi adhésions",
      "1 organisation",
      "Support email",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description: "Pour agences établies (multi-campagnes)",
    monthlyFee: 499,
    commissionPerAdhesion: 3,
    maxUsers: 50,
    maxCampaigns: 10,
    features: [
      "Tout Starter +",
      "Quality Engine",
      "Multi-équipes",
      "Facturation automatique",
      "Scoring attrition",
      "API accès",
      "Support prioritaire",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Pour réseaux nationaux et ONG directes",
    monthlyFee: 1499,
    commissionPerAdhesion: 2,
    maxUsers: -1, // illimité
    maxCampaigns: -1,
    features: [
      "Tout Pro +",
      "Multi-tenant (plusieurs ONG)",
      "White label",
      "IA prédictive attrition avancée",
      "Intégrations CRM",
      "SLA 99.9%",
      "Account manager dédié",
      "Formation terrain",
    ],
  },
]

// ─── MODULES OPTIONNELS ─────────────────────────────────────────────────────────

export interface AddonModule {
  id: string
  name: string
  monthlyFee: number
  description: string
}

export const ADDONS: AddonModule[] = [
  {
    id: "quality_engine",
    name: "Quality Engine Pro",
    monthlyFee: 149,
    description: "Scoring avancé, alertes attrition, benchmarks sectoriels",
  },
  {
    id: "billing_auto",
    name: "Facturation automatique",
    monthlyFee: 99,
    description: "Génération PDF, envoi auto, rapprochement bancaire",
  },
  {
    id: "field_app",
    name: "App Terrain",
    monthlyFee: 199,
    description: "App mobile recruteurs, géoloc, check-in/out, signature",
  },
  {
    id: "analytics_ai",
    name: "Analytics IA",
    monthlyFee: 299,
    description: "Prédiction attrition ML, optimisation zones, scoring recruteurs",
  },
  {
    id: "crm_integration",
    name: "Intégrations CRM",
    monthlyFee: 199,
    description: "Salesforce, HubSpot, connecteurs API ONG",
  },
]

// ─── SIMULATION ─────────────────────────────────────────────────────────────────

export function simulatePricing(
  planId: string,
  monthlyAdhesions: number,
  months: number = 12,
  addonIds: string[] = []
): PricingSimulation & { addonsMonthly: number; totalWithAddons: number } {
  const plan = PLANS.find((p) => p.id === planId)
  if (!plan) throw new Error(`Plan "${planId}" not found`)

  const addonsMonthly = addonIds.reduce((sum, id) => {
    const addon = ADDONS.find((a) => a.id === id)
    return sum + (addon?.monthlyFee || 0)
  }, 0)

  const totalRevenueSaaS = (plan.monthlyFee + addonsMonthly) * months
  const totalRevenueCommissions = plan.commissionPerAdhesion * monthlyAdhesions * months
  const totalRevenue = totalRevenueSaaS + totalRevenueCommissions
  const avgMonthlyRevenue = totalRevenue / months
  const ltv12Months = totalRevenue // pour 12 mois c'est le même

  return {
    plan,
    monthlyAdhesions,
    months,
    totalRevenueSaaS,
    totalRevenueCommissions,
    totalRevenue,
    avgMonthlyRevenue,
    ltv12Months,
    addonsMonthly,
    totalWithAddons: totalRevenue,
  }
}

// ─── MÉTRIQUES SaaS ─────────────────────────────────────────────────────────────

export interface SaaSMetrics {
  mrr: number // Monthly Recurring Revenue
  arr: number // Annual Recurring Revenue
  arpu: number // Average Revenue Per User (org)
  ltv: number // Lifetime Value (24 months assumed)
  cac: number // Customer Acquisition Cost (estimé)
  ltvCacRatio: number
  paybackMonths: number
}

export function computeSaaSMetrics(
  activeOrgs: number,
  avgPlanFee: number,
  avgCommissionsPerOrg: number,
  avgAddonsPerOrg: number,
  estimatedCAC: number = 2000
): SaaSMetrics {
  const mrr = activeOrgs * (avgPlanFee + avgCommissionsPerOrg + avgAddonsPerOrg)
  const arr = mrr * 12
  const arpu = mrr / Math.max(1, activeOrgs)
  const ltv = arpu * 24 // 24 months average lifetime
  const ltvCacRatio = ltv / estimatedCAC
  const paybackMonths = estimatedCAC / arpu

  return {
    mrr,
    arr,
    arpu,
    ltv,
    cac: estimatedCAC,
    ltvCacRatio,
    paybackMonths,
  }
}
