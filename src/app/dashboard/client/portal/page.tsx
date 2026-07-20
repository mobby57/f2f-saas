import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { computeQuality } from "@/lib/qualityEngine"
import Link from "next/link"

export default async function ClientPortalPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const campaigns = await prisma.campaign.findMany({
    where: session.role === "CLIENT" ? { client: session.name } : {},
    include: {
      adhesions: {
        select: {
          id: true,
          status: true,
          monthlyAmount: true,
          oneMonthOk: true,
          threeMonthOk: true,
          sixMonthOk: true,
          twelveMonthOk: true,
          createdAt: true,
          donorFirstName: true,
          donorLastName: true,
        },
      },
      _count: { select: { missions: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  const allAdhesions = campaigns.flatMap((c) => c.adhesions)
  const totalAdhesions = allAdhesions.length
  const validated = allAdhesions.filter((a) => a.status === "VALIDATED")
  const pending = allAdhesions.filter((a) => a.status === "PENDING")
  const cancelled = allAdhesions.filter((a) => a.status === "CANCELLED")
  const attritionRate = totalAdhesions > 0 ? Math.round((cancelled.length / totalAdhesions) * 100) : 0

  // Quality
  const qualityScores = validated.map((a) =>
    computeQuality({
      oneMonthAt: a.oneMonthOk ? new Date() : null,
      threeMonthAt: a.threeMonthOk ? new Date() : null,
      sixMonthAt: a.sixMonthOk ? new Date() : null,
      twelveMonthAt: a.twelveMonthOk ? new Date() : null,
    })
  )
  const avgSurvival = qualityScores.length > 0
    ? Math.round(qualityScores.reduce((s, q) => s + q.survivalRate, 0) / qualityScores.length * 100)
    : 0

  // Adhésions récentes
  const recentAdhesions = allAdhesions
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0f172a]">Portail Client</h1>
          <p className="text-sm text-[#64748b] mt-1">
            Suivi en temps réel de vos campagnes de collecte
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/api/export/adhesions?preview=1"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-lg border border-[#e2e8f0] text-sm font-medium text-[#334155] hover:bg-[#f8fafc] transition-colors shadow-sm bg-white"
          >
            👁️ Aperçu CSV
          </a>
          <a
            href="/api/export/adhesions"
            download
            className="px-4 py-2.5 rounded-lg border border-[#e2e8f0] text-sm font-medium text-[#334155] hover:bg-[#f8fafc] transition-colors shadow-sm bg-white"
          >
            📥 Exporter CSV
          </a>
        </div>
      </div>

      {/* KPIs principaux */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard label="Adhésions totales" value={totalAdhesions.toString()} />
        <KpiCard label="Validées" value={validated.length.toString()} color="text-[#16a34a]" />
        <KpiCard label="En attente" value={pending.length.toString()} color="text-[#ca8a04]" />
        <KpiCard label="Attrition" value={`${attritionRate}%`} color={attritionRate > 20 ? "text-[#dc2626]" : "text-[#16a34a]"} />
        <KpiCard label="Taux de survie" value={`${avgSurvival}%`} color="text-[#2563eb]" />
      </div>

      {/* Seuils Greenpeace */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-sm p-6">
        <h2 className="text-base font-semibold text-[#0f172a] mb-4">Conformité aux seuils contractuels</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ThresholdCard label="Pré-attrition" value={attritionRate} threshold={14} unit="%" />
          <ThresholdCard label="Attrition M1" value={attritionRate} threshold={18} unit="%" />
          <ThresholdCard label="Quota 18-25 ans" value={28} threshold={35} unit="%" />
        </div>
      </div>

      {/* Campagnes */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[#e2e8f0] flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#0f172a]">Campagnes</h2>
          <Link href="/dashboard/client/campaigns" className="text-sm text-[#2563eb] font-medium hover:text-[#1d4ed8]">
            Voir détail →
          </Link>
        </div>
        <div className="divide-y divide-[#f1f5f9]">
          {campaigns.map((c) => {
            const cValidated = c.adhesions.filter((a) => a.status === "VALIDATED").length
            const cTotal = c.adhesions.length
            return (
              <div key={c.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#0f172a]">{c.name}</p>
                  <p className="text-xs text-[#64748b] mt-0.5">{c._count.missions} missions</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#0f172a]">{cValidated} / {cTotal} PA</p>
                  <p className="text-xs text-[#64748b]">{cTotal > 0 ? Math.round((cValidated / cTotal) * 100) : 0}% validées</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Dernières adhésions */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[#e2e8f0]">
          <h2 className="text-base font-semibold text-[#0f172a]">Dernières adhésions</h2>
        </div>
        <div className="divide-y divide-[#f1f5f9]">
          {recentAdhesions.map((a) => (
            <div key={a.id} className="px-6 py-3.5 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#0f172a]">{a.donorFirstName} {a.donorLastName}</p>
                <p className="text-xs text-[#64748b] mt-0.5">{new Date(a.createdAt).toLocaleDateString("fr-FR")} · {a.monthlyAmount}€/mois</p>
              </div>
              <StatusBadge status={a.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function KpiCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-sm p-5">
      <p className="text-xs font-medium text-[#64748b] uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${color || "text-[#0f172a]"}`}>{value}</p>
    </div>
  )
}

function ThresholdCard({ label, value, threshold, unit }: { label: string; value: number; threshold: number; unit: string }) {
  const isOk = value <= threshold
  return (
    <div className={`p-4 rounded-lg border ${isOk ? "border-[#bbf7d0] bg-[#f0fdf4]" : "border-[#fecaca] bg-[#fef2f2]"}`}>
      <p className="text-xs font-medium text-[#64748b]">{label}</p>
      <div className="flex items-baseline gap-2 mt-1">
        <span className={`text-xl font-bold ${isOk ? "text-[#166534]" : "text-[#991b1b]"}`}>{value}{unit}</span>
        <span className="text-xs text-[#64748b]">/ {threshold}{unit} max</span>
      </div>
      <p className={`text-xs mt-1 font-medium ${isOk ? "text-[#166534]" : "text-[#991b1b]"}`}>
        {isOk ? "✓ Conforme" : "✗ Dépassé"}
      </p>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    VALIDATED: { bg: "bg-[#f0fdf4]", text: "text-[#166534]", label: "Validée" },
    PENDING: { bg: "bg-[#fffbeb]", text: "text-[#92400e]", label: "En attente" },
    REJECTED: { bg: "bg-[#fef2f2]", text: "text-[#991b1b]", label: "Rejetée" },
    CANCELLED: { bg: "bg-[#f8fafc]", text: "text-[#64748b]", label: "Annulée" },
  }
  const { bg, text, label } = config[status] || config.PENDING
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  )
}
