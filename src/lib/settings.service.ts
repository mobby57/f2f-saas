import { prisma } from "./prisma"
import type { RetrocessionTier } from "./progressive-retrocession.service"

export interface RetrocessionTierConfig {
  tier: RetrocessionTier
  minVolume: number
  rate: number
}

export interface PricingSettings {
  revenuePerAdhesion: number
  orgShare: number
  agencyShare: number
  tiers: RetrocessionTierConfig[]
}

export interface QualityThresholdSettings {
  bronze_m3: number
  bronze_audit: number
  bronze_compliance: number
  silver_m3: number
  silver_m6: number
  silver_audit: number
  gold_m6: number
  gold_m12: number
  gold_audit: number
  platinum_m12: number
  platinum_audit: number
  platinum_months: number
  bonus_m3_threshold: number
  bonus_m3_amount: number
  bonus_m6_threshold: number
  bonus_m6_amount: number
  bonus_m12_threshold: number
  bonus_m12_amount: number
  malus_m1_threshold: number
  malus_m1_amount: number
  malus_m3_threshold: number
  malus_m3_amount: number
  malus_m6_threshold: number
  malus_m6_amount: number
  ews_volume_decline: number
  ews_reject_spike: number
  ews_survival_m1_min: number
  ews_late_entry_max: number
  max_volume_share: number
  min_cert_for_premium: string
}

export interface NotificationChannelSettings {
  email: boolean
  sms: boolean
  inApp: boolean
}

export interface NotificationSettings {
  qualityAlerts: NotificationChannelSettings
  missionReminders: NotificationChannelSettings
  invoiceIssued: NotificationChannelSettings
  certificationChanges: NotificationChannelSettings
  ewsAlerts: NotificationChannelSettings
  qualityM1Min: number
  qualityM3Min: number
  rejectRateMax: number
}

export interface ExportSettings {
  format: "CSV" | "JSON" | "IRAISER"
  frequency: "DAILY" | "WEEKLY" | "MONTHLY"
  webhookUrl: string
  webhookEnabled: boolean
  includeCustomFields: boolean
}

export interface CronJobSettings {
  id: string
  label: string
  path: string
  frequency: string
  enabled: boolean
}

export const DEFAULT_PRICING: PricingSettings = {
  revenuePerAdhesion: 260,
  orgShare: 230,
  agencyShare: 30,
  tiers: [
    { tier: "EXCELLENCE", minVolume: 300, rate: 245 },
    { tier: "PERFORMANCE", minVolume: 150, rate: 238 },
    { tier: "STANDARD", minVolume: 50, rate: 230 },
    { tier: "STARTER", minVolume: 0, rate: 220 },
  ],
}

export const DEFAULT_QUALITY_THRESHOLDS: QualityThresholdSettings = {
  bronze_m3: 70,
  bronze_audit: 60,
  bronze_compliance: 80,
  silver_m3: 78,
  silver_m6: 65,
  silver_audit: 70,
  gold_m6: 75,
  gold_m12: 60,
  gold_audit: 80,
  platinum_m12: 70,
  platinum_audit: 90,
  platinum_months: 12,
  bonus_m3_threshold: 80,
  bonus_m3_amount: 10,
  bonus_m6_threshold: 70,
  bonus_m6_amount: 15,
  bonus_m12_threshold: 60,
  bonus_m12_amount: 20,
  malus_m1_threshold: 85,
  malus_m1_amount: 20,
  malus_m3_threshold: 65,
  malus_m3_amount: 30,
  malus_m6_threshold: 55,
  malus_m6_amount: 50,
  ews_volume_decline: 25,
  ews_reject_spike: 10,
  ews_survival_m1_min: 80,
  ews_late_entry_max: 20,
  max_volume_share: 40,
  min_cert_for_premium: "GOLD",
}

export const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  qualityAlerts: { email: true, sms: false, inApp: true },
  missionReminders: { email: true, sms: true, inApp: true },
  invoiceIssued: { email: true, sms: false, inApp: true },
  certificationChanges: { email: true, sms: false, inApp: true },
  ewsAlerts: { email: true, sms: true, inApp: true },
  qualityM1Min: 85,
  qualityM3Min: 70,
  rejectRateMax: 15,
}

export const DEFAULT_EXPORTS: ExportSettings = {
  format: "CSV",
  frequency: "WEEKLY",
  webhookUrl: "",
  webhookEnabled: false,
  includeCustomFields: true,
}

export const CRON_JOBS: CronJobSettings[] = [
  { id: "attrition", label: "Attrition quotidienne", path: "/api/cron/attrition", frequency: "Quotidien 06:00", enabled: true },
  { id: "bonus-malus", label: "Bonus / Malus mensuel", path: "/api/cron/bonus-malus", frequency: "Mensuel J+1", enabled: true },
  { id: "contract-billing", label: "Facturation contrats", path: "/api/cron/contract-billing", frequency: "Mensuel J+1", enabled: true },
  { id: "certification", label: "Recalcul certifications", path: "/api/cron/certification", frequency: "Hebdomadaire", enabled: true },
  { id: "quality-alerts", label: "Alertes qualité", path: "/api/cron/quality-alerts", frequency: "Quotidien 08:00", enabled: true },
  { id: "ews", label: "Early Warning System", path: "/api/cron/ews", frequency: "Quotidien 07:00", enabled: true },
  { id: "daily-emails", label: "Emails quotidiens", path: "/api/cron/daily-emails", frequency: "Quotidien 18:00", enabled: true },
  { id: "mission-reminders", label: "Rappels missions", path: "/api/cron/mission-reminders", frequency: "Quotidien 20:00", enabled: true },
  { id: "weekly-report", label: "Rapport hebdo managers", path: "/api/cron/weekly-report", frequency: "Lundi 09:00", enabled: true },
  { id: "weekly-client-report", label: "Rapport hebdo ONG", path: "/api/cron/weekly-client-report", frequency: "Lundi 10:00", enabled: true },
  { id: "monthly-reports", label: "Rapports mensuels", path: "/api/cron/monthly-reports", frequency: "Mensuel J+3", enabled: true },
  { id: "accompaniment-reminders", label: "Rappels accompagnement", path: "/api/cron/accompaniment-reminders", frequency: "Hebdomadaire", enabled: true },
  { id: "anonymization", label: "Anonymisation RGPD", path: "/api/cron/anonymization", frequency: "Mensuel", enabled: true },
  { id: "recovery", label: "Récupération donateurs", path: "/api/cron/recovery", frequency: "Quotidien", enabled: true },
  { id: "non-conformities", label: "Non-conformités", path: "/api/cron/non-conformities", frequency: "Quotidien", enabled: true },
]

export async function getSetting<T extends object>(key: string, defaults: T): Promise<T> {
  const row = await prisma.appSetting.findUnique({ where: { key } })
  if (!row) return defaults
  try {
    return { ...defaults, ...JSON.parse(row.value) as Partial<T> }
  } catch {
    return defaults
  }
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  await prisma.appSetting.upsert({
    where: { key },
    create: { key, value: JSON.stringify(value) },
    update: { value: JSON.stringify(value) },
  })
}

export function orgSettingsKey(scope: string, organizationId: string): string {
  return `org:${organizationId}:${scope}`
}

export async function getPricingSettings(): Promise<PricingSettings> {
  return getSetting("pricing", DEFAULT_PRICING)
}

export async function getQualityThresholdSettings(): Promise<QualityThresholdSettings> {
  return getSetting("quality_thresholds", DEFAULT_QUALITY_THRESHOLDS)
}

export async function getNotificationSettings(organizationId: string): Promise<NotificationSettings> {
  return getSetting(orgSettingsKey("notifications", organizationId), DEFAULT_NOTIFICATIONS)
}

export async function getExportSettings(organizationId: string): Promise<ExportSettings> {
  return getSetting(orgSettingsKey("exports", organizationId), DEFAULT_EXPORTS)
}

export async function getCronSettings(): Promise<CronJobSettings[]> {
  const saved = await getSetting<{ jobs: CronJobSettings[] }>("cron_jobs", { jobs: CRON_JOBS })
  const byId = new Map(saved.jobs.map((j) => [j.id, j]))
  return CRON_JOBS.map((job) => ({ ...job, enabled: byId.get(job.id)?.enabled ?? job.enabled }))
}
