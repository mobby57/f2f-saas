import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function MyDayPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  // Stats du jour
  const todayAdhesions = await prisma.adhesion.findMany({
    where: {
      recruiterId: session.id,
      createdAt: { gte: today, lt: tomorrow },
    },
    orderBy: { createdAt: "desc" },
    include: { campaign: { select: { name: true, client: true } } },
  })

  const validated = todayAdhesions.filter((a) => a.status === "VALIDATED").length
  const rejected = todayAdhesions.filter((a) => a.status === "REJECTED").length
  const pending = todayAdhesions.filter((a) => a.status === "PENDING").length
  const total = todayAdhesions.length
  const conversionRate = total > 0 ? Math.round((validated / total) * 100) : 0

  // Objectif (configurable plus tard)
  const dailyTarget = 5
  const progressPercent = Math.min(Math.round((validated / dailyTarget) * 100), 100)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Ma journée</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {today.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
          </p>
        </div>
        <Link
          href="/dashboard/adhesions/new"
          className="px-4 py-2.5 rounded-lg bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 transition-colors"
        >
          + Adhésion
        </Link>
      </div>

      {/* Objectif progress */}
      <div className="p-5 rounded-xl border border-white/10 bg-white/[0.03]">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-400">Objectif du jour</span>
          <span className="text-sm font-medium">{validated}/{dailyTarget}</span>
        </div>
        <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              progressPercent >= 100 ? "bg-green-500" : progressPercent >= 60 ? "bg-blue-500" : "bg-yellow-500"
            }`}
            style={{ width: `${progressPercent}%` }}
            role="progressbar"
            aria-valuenow={validated}
            aria-valuemax={dailyTarget}
          />
        </div>
        {progressPercent >= 100 && (
          <p className="text-xs text-green-400 mt-2">🎉 Objectif atteint ! Continue comme ça.</p>
        )}
      </div>

      {/* KPI rapides */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MiniKpi label="Validées" value={validated} color="text-green-400" />
        <MiniKpi label="En attente" value={pending} color="text-yellow-400" />
        <MiniKpi label="Rejetées" value={rejected} color="text-red-400" />
        <MiniKpi label="Conversion" value={`${conversionRate}%`} color="text-blue-400" />
      </div>

      {/* Revenu généré */}
      <div className="p-4 rounded-xl border border-white/10 bg-white/[0.03] flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400">Revenu généré aujourd&apos;hui</p>
          <p className="text-2xl font-bold mt-1">{(validated * 260).toLocaleString("fr-FR")} €</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Marge agence</p>
          <p className="text-lg font-semibold text-green-400">{(validated * 30).toLocaleString("fr-FR")} €</p>
        </div>
      </div>

      {/* Liste adhésions du jour */}
      <div className="border border-white/10 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10 bg-white/[0.02]">
          <h2 className="text-sm font-medium">Adhésions du jour ({total})</h2>
        </div>
        {todayAdhesions.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500 text-sm">Aucune adhésion aujourd&apos;hui</p>
            <Link
              href="/dashboard/adhesions/new"
              className="inline-block mt-3 text-sm text-blue-400 hover:text-blue-300"
            >
              Créer la première →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {todayAdhesions.map((a) => (
              <div key={a.id} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{a.donorFirstName} {a.donorLastName}</p>
                  <p className="text-xs text-gray-500">{a.campaign.client} · {a.monthlyAmount}€/mois</p>
                </div>
                <StatusPill status={a.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function MiniKpi({ label, value, color }: { label: string; value: number | string; color: string }) {
  return (
    <div className="p-3 rounded-lg border border-white/10 bg-white/[0.03] text-center">
      <p className={`text-xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
    </div>
  )
}

function StatusPill({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    VALIDATED: { bg: "bg-green-500/10", text: "text-green-400", label: "Validée" },
    PENDING: { bg: "bg-yellow-500/10", text: "text-yellow-400", label: "En attente" },
    REJECTED: { bg: "bg-red-500/10", text: "text-red-400", label: "Rejetée" },
    CANCELLED: { bg: "bg-gray-500/10", text: "text-gray-400", label: "Annulée" },
  }
  const { bg, text, label } = config[status] ?? config.PENDING
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  )
}
