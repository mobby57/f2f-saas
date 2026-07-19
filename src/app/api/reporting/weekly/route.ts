import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getTenantContext, tenantWhere } from "@/lib/tenant"
import {
  calculateRecruitmentHours,
  calculatePreAttrition,
  calculateAgeDemographics,
  median,
  evaluateAgainstThresholds,
  type MissionReportKPIs,
} from "@/lib/missionReporting.service"

/**
 * GET /api/reporting/weekly
 *
 * Génère le rapport hebdomadaire par campagne/organisation.
 * Format conforme aux exigences CDC Greenpeace.
 *
 * Query params:
 * - campaignId (optional, filter by campaign)
 * - week (optional, ISO week number — defaults to current week)
 * - year (optional, defaults to current year)
 * - format: "json" | "csv" (default json)
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const ctx = await getTenantContext()
  if (!ctx) {
    return NextResponse.json({ error: "Contexte tenant manquant" }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const campaignId = searchParams.get("campaignId")
  const format = searchParams.get("format") || "json"
  const preview = searchParams.get("preview") === "1"

  // Calcul de la semaine
  const now = new Date()
  const year = Number(searchParams.get("year")) || now.getFullYear()
  const currentWeek = getISOWeek(now)
  const week = Number(searchParams.get("week")) || currentWeek

  // Dates de la semaine demandée
  const { start, end } = getWeekDates(year, week)

  // Récupération des missions de la semaine
  const missions = await prisma.mission.findMany({
    where: {
      date: { gte: start, lte: end },
      campaign: {
        ...tenantWhere(ctx),
        ...(campaignId ? { id: campaignId } : {}),
      },
    },
    include: {
      team: { select: { name: true } },
      campaign: { select: { name: true, client: true, organizationId: true } },
      checkins: {
        select: { checkInAt: true, checkOutAt: true, userId: true },
      },
    },
    orderBy: { date: "asc" },
  })

  // Pour chaque mission, récupérer les adhésions
  const missionReports: MissionReportKPIs[] = []

  for (const mission of missions) {
    const adhesions = await prisma.adhesion.findMany({
      where: {
        campaignId: mission.campaignId,
        createdAt: {
          gte: new Date(mission.date.toISOString().split("T")[0] + "T00:00:00Z"),
          lte: new Date(mission.date.toISOString().split("T")[0] + "T23:59:59Z"),
        },
      },
      select: {
        monthlyAmount: true,
        donorAge: true,
        status: true,
        oneMonthOk: true,
        threeMonthOk: true,
        sixMonthOk: true,
        twelveMonthOk: true,
      },
    })

    // Compter les onboarding réussis pour la pré-attrition
    const onboardingCount = await prisma.donorOnboarding.count({
      where: {
        adhesion: {
          campaignId: mission.campaignId,
          createdAt: {
            gte: new Date(mission.date.toISOString().split("T")[0] + "T00:00:00Z"),
            lte: new Date(mission.date.toISOString().split("T")[0] + "T23:59:59Z"),
          },
        },
        status: "FIRST_DEBIT_OK",
      },
    })

    const hours = calculateRecruitmentHours(mission.checkins)
    const recruiters = new Set(mission.checkins.map(c => c.userId))
    const amounts = adhesions.map(a => a.monthlyAmount)
    const ages = adhesions.map(a => a.donorAge).filter((a): a is number => a !== null)
    const demographics = calculateAgeDemographics(ages)
    const preAttrition = calculatePreAttrition(adhesions.length, onboardingCount)

    // Attrition par milestone
    const calcAttrition = (field: "oneMonthOk" | "threeMonthOk" | "sixMonthOk" | "twelveMonthOk") => {
      const withData = adhesions.filter(a => a[field] !== null)
      return withData.length > 0 ? withData.filter(a => a[field] === false).length / withData.length : null
    }

    const report: MissionReportKPIs = {
      missionId: mission.id,
      missionDate: mission.date.toISOString().split("T")[0],
      location: mission.location,
      missionType: mission.missionType,
      region: mission.region,
      campaignName: mission.campaign.name,
      teamName: mission.team.name,

      totalSignatures: adhesions.length,
      validatedAdhesions: adhesions.filter(a => a.status === "VALIDATED").length,
      rejectedAdhesions: adhesions.filter(a => a.status === "REJECTED").length,
      cancelledAdhesions: adhesions.filter(a => a.status === "CANCELLED").length,

      totalRecruitmentHours: Math.round(hours * 100) / 100,
      adhesionsPerHour: hours > 0 ? Math.round((adhesions.length / hours) * 100) / 100 : 0,
      recruitersCount: recruiters.size,

      averageDonation: amounts.length > 0
        ? Math.round((amounts.reduce((s, a) => s + a, 0) / amounts.length) * 100) / 100
        : 0,
      medianDonation: median(amounts) ?? 0,

      ...demographics,

      preAttritionRate: preAttrition !== null ? Math.round(preAttrition * 10000) / 10000 : null,
      attritionM1: calcAttrition("oneMonthOk"),
      attritionM3: calcAttrition("threeMonthOk"),
      attritionM6: calcAttrition("sixMonthOk"),
      attritionM12: calcAttrition("twelveMonthOk"),
    }

    missionReports.push(report)
  }

  // Totaux de la semaine
  const totals = {
    totalMissions: missionReports.length,
    totalSignatures: missionReports.reduce((s, r) => s + r.totalSignatures, 0),
    totalValidated: missionReports.reduce((s, r) => s + r.validatedAdhesions, 0),
    totalHours: Math.round(missionReports.reduce((s, r) => s + r.totalRecruitmentHours, 0) * 100) / 100,
    totalRecruiters: new Set(missions.flatMap(m => m.checkins.map(c => c.userId))).size,
    globalAdhesionsPerHour: 0,
    globalAverageDonation: 0,
    globalAverageAge: null as number | null,
    globalAgeUnder25: null as number | null,
    globalPreAttrition: null as number | null,
    weekCompliance: [] as Array<{ missionId: string; compliant: boolean; violations: string[] }>,
  }

  const totalHours = totals.totalHours
  if (totalHours > 0) {
    totals.globalAdhesionsPerHour = Math.round((totals.totalSignatures / totalHours) * 100) / 100
  }

  const allAmounts = missionReports.flatMap(r => [r.averageDonation]).filter(a => a > 0)
  if (allAmounts.length > 0) {
    totals.globalAverageDonation = Math.round((allAmounts.reduce((s, a) => s + a, 0) / allAmounts.length) * 100) / 100
  }

  const avgAges = missionReports.map(r => r.averageAge).filter((a): a is number => a !== null)
  if (avgAges.length > 0) {
    totals.globalAverageAge = Math.round(avgAges.reduce((s, a) => s + a, 0) / avgAges.length)
  }

  const under25s = missionReports.map(r => r.ageUnder25Percent).filter((a): a is number => a !== null)
  if (under25s.length > 0) {
    totals.globalAgeUnder25 = Math.round((under25s.reduce((s, a) => s + a, 0) / under25s.length) * 10000) / 10000
  }

  const preAttritions = missionReports.map(r => r.preAttritionRate).filter((a): a is number => a !== null)
  if (preAttritions.length > 0) {
    totals.globalPreAttrition = Math.round((preAttritions.reduce((s, a) => s + a, 0) / preAttritions.length) * 10000) / 10000
  }

  // Évaluation conformité pour chaque mission
  for (const report of missionReports) {
    const evaluation = evaluateAgainstThresholds(report)
    totals.weekCompliance.push({
      missionId: report.missionId,
      compliant: evaluation.compliant,
      violations: evaluation.violations,
    })
  }

  // Format CSV si demandé
  if (format === "csv") {
    const headers = [
      "Date", "Ville", "Canal", "Région", "Campagne", "Équipe",
      "Signatures", "Validées", "Heures", "Taux/h", "Recruteurs",
      "Don moyen", "Âge moyen", "% 18-25", "% 30-75",
      "Pré-attrition", "Attrition M1", "Attrition M3", "Attrition M6", "Attrition M12",
    ].join(";")

    const rows = missionReports.map(r => [
      r.missionDate,
      `"${r.location}"`,
      r.missionType,
      r.region || "",
      `"${r.campaignName}"`,
      `"${r.teamName}"`,
      r.totalSignatures,
      r.validatedAdhesions,
      r.totalRecruitmentHours,
      r.adhesionsPerHour,
      r.recruitersCount,
      r.averageDonation,
      r.averageAge ?? "",
      r.ageUnder25Percent !== null ? (r.ageUnder25Percent * 100).toFixed(1) + "%" : "",
      r.age30to75Percent !== null ? (r.age30to75Percent * 100).toFixed(1) + "%" : "",
      r.preAttritionRate !== null ? (r.preAttritionRate * 100).toFixed(1) + "%" : "",
      r.attritionM1 !== null ? (r.attritionM1 * 100).toFixed(1) + "%" : "",
      r.attritionM3 !== null ? (r.attritionM3 * 100).toFixed(1) + "%" : "",
      r.attritionM6 !== null ? (r.attritionM6 * 100).toFixed(1) + "%" : "",
      r.attritionM12 !== null ? (r.attritionM12 * 100).toFixed(1) + "%" : "",
    ].join(";"))

    const csv = "\uFEFF" + [headers, ...rows].join("\n")
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `${preview ? "inline" : "attachment"}; filename="rapport-hebdo-S${week}-${year}.csv"`,
      },
    })
  }

  // Réponse JSON
  return NextResponse.json({
    week,
    year,
    period: { start: start.toISOString().split("T")[0], end: end.toISOString().split("T")[0] },
    missions: missionReports,
    totals,
    generatedAt: new Date().toISOString(),
  })
}

// ─── HELPERS ────────────────────────────────────────────────────────────────

function getISOWeek(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
}

function getWeekDates(year: number, week: number): { start: Date; end: Date } {
  const jan1 = new Date(Date.UTC(year, 0, 1))
  const dayOfWeek = jan1.getUTCDay() || 7
  const firstMonday = new Date(jan1)
  firstMonday.setUTCDate(jan1.getUTCDate() + (1 - dayOfWeek) + (dayOfWeek > 4 ? 7 : 0))

  const start = new Date(firstMonday)
  start.setUTCDate(firstMonday.getUTCDate() + (week - 1) * 7)

  const end = new Date(start)
  end.setUTCDate(start.getUTCDate() + 6)
  end.setUTCHours(23, 59, 59, 999)

  return { start, end }
}
