import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function AlertsPage() {
  const session = await getSession()
  if (!session || !["MANAGER", "ADMIN"].includes(session.role)) redirect("/dashboard")

  // Adhésions en attente de vérification attrition
  const pendingChecks = await prisma.adhesion.findMany({
    where: {
      status: "VALIDATED",
      validatedAt: { not: null },
      OR: [
        { oneMonthOk: null },
        { threeMonthOk: null },
        { sixMonthOk: null },
        { twelveMonthOk: null },
      ],
    },
    include: {
      recruiter: { select: { name: true } },
      campaign: { select: { name: true, client: true } },
    },
    orderBy: { validatedAt: "asc" },
    take: 100,
  })

  // Catégoriser par checkpoint
  const now = new Date()
  const alerts: {
    id: string
    donorName: string
    recruiter: string
    campaign: string
    checkpoint: string
    daysSince: number
    severity: "high" | "medium" | "low"
  }[] = []

  for (const a of pendingChecks) {
    if (!a.validatedAt) continue
    const days = Math.floor((now.getTime() - a.validatedAt.getTime()) / (1000 * 60 * 60 * 24))

    if (days >= 365 && a.twelveMonthOk === null) {
      alerts.push({
        id: a.id,
        donorName: `${a.donorFirstName} ${a.donorLastName}`,
        recruiter: a.recruiter.name,
        campaign: `${a.campaign.name} (${a.campaign.client})`,
        checkpoint: "J+365",
        daysSince: days,
        severity: "high",
      })
    } else if (days >= 180 && a.sixMonthOk === null) {
      alerts.push({
        id: a.id,
        donorName: `${a.donorFirstName} ${a.donorLastName}`,
        recruiter: a.recruiter.name,
        campaign: `${a.campaign.name} (${a.campaign.client})`,
        checkpoint: "J+180",
        daysSince: days,
        severity: "high",
      })
    } else if (days >= 90 && a.threeMonthOk === null) {
      alerts.push({
        id: a.id,
        donorName: `${a.donorFirstName} ${a.donorLastName}`,
        recruiter: a.recruiter.name,
        campaign: `${a.campaign.name} (${a.campaign.client})`,
        checkpoint: "J+90",
        daysSince: days,
        severity: "medium",
      })
    } else if (days >= 30 && a.oneMonthOk === null) {
      alerts.push({
        id: a.id,
        donorName: `${a.donorFirstName} ${a.donorLastName}`,
        recruiter: a.recruiter.name,
        campaign: `${a.campaign.name} (${a.campaign.client})`,
        checkpoint: "J+30",
        daysSince: days,
        severity: "low",
      })
    }
  }

  // Trier par sévérité
  const severityOrder = { high: 0, medium: 1, low: 2 }
  alerts.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])

  const highCount = alerts.filter((a) => a.severity === "high").length
  const mediumCount = alerts.filter((a) => a.severity === "medium").length
  const lowCount = alerts.filter((a) => a.severity === "low").length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold">Alertes qualité</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Suivi attrition — adhésions à vérifier
        </p>
      </div>

      {/* Résumé alertes */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-red-200 bg-red-50">
          <p className="text-2xl font-bold text-red-700">{highCount}</p>
          <p className="text-xs text-slate-500 mt-1">Critiques (J+180/365)</p>
        </div>
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50">
          <p className="text-2xl font-bold text-amber-700">{mediumCount}</p>
          <p className="text-xs text-slate-500 mt-1">Attention (J+90)</p>
        </div>
        <div className="p-4 rounded-xl border border-blue-200 bg-blue-50">
          <p className="text-2xl font-bold text-blue-700">{lowCount}</p>
          <p className="text-xs text-slate-500 mt-1">À surveiller (J+30)</p>
        </div>
      </div>

      {/* Liste alertes */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
          <h2 className="text-sm font-medium text-slate-700">{alerts.length} alertes actives</h2>
        </div>
        {alerts.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-green-600 text-sm font-medium">✓ Aucune alerte — qualité excellente</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {alerts.map((alert) => (
              <div key={alert.id} className="px-4 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <SeverityDot severity={alert.severity} />
                  <div>
                    <p className="text-sm font-medium text-slate-800">{alert.donorName}</p>
                    <p className="text-xs text-slate-500">
                      {alert.campaign} · par {alert.recruiter}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-slate-700">{alert.checkpoint}</p>
                  <p className="text-xs text-slate-400">{alert.daysSince} jours</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function SeverityDot({ severity }: { severity: "high" | "medium" | "low" }) {
  const colors = {
    high: "bg-red-400",
    medium: "bg-yellow-400",
    low: "bg-blue-400",
  }
  return (
    <span className={`w-2.5 h-2.5 rounded-full ${colors[severity]}`} aria-hidden="true" />
  )
}
