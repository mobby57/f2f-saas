import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { FieldMissionActions } from "./field-mission-actions"

export default async function MyDayPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  // Mission du jour
  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { teamId: true },
  })

  const todayMission = user?.teamId ? await prisma.mission.findFirst({
    where: {
      teamId: user.teamId,
      date: { gte: today, lt: tomorrow },
      status: { in: ["PLANNED", "IN_PROGRESS"] },
    },
    select: { id: true, location: true, status: true },
  }) : null

  const existingCheckin = todayMission ? await prisma.checkin.findFirst({
    where: { missionId: todayMission.id, userId: session.id },
    select: { id: true, checkInAt: true, checkOutAt: true },
  }) : null

  // Adhésions du jour
  const todayAdhesions = await prisma.adhesion.findMany({
    where: { recruiterId: session.id, createdAt: { gte: today, lt: tomorrow } },
    orderBy: { createdAt: "desc" },
    include: { campaign: { select: { name: true, client: true } } },
  })

  const validated = todayAdhesions.filter((a) => a.status === "VALIDATED").length
  const pending = todayAdhesions.filter((a) => a.status === "PENDING").length
  const rejected = todayAdhesions.filter((a) => a.status === "REJECTED").length
  const total = todayAdhesions.length
  const dailyTarget = 5
  const progressPercent = Math.min(Math.round((validated / dailyTarget) * 100), 100)

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Ma journée</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {today.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
          </p>
        </div>
        <Link
          href="/dashboard/adhesions/new"
          className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm"
        >
          + Adhésion
        </Link>
      </div>

      {/* Check-in */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        {todayMission ? (
          <FieldMissionActions mission={todayMission} checkin={existingCheckin} />
        ) : (
          <div className="text-center py-4">
            <p className="text-sm text-slate-400">Pas de mission planifiée aujourd&apos;hui</p>
          </div>
        )}
      </div>

      {/* Objectif du jour */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-500">Objectif du jour</span>
          <span className="text-sm font-bold text-slate-900">{validated} / {dailyTarget} PA</span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              progressPercent >= 100 ? "bg-green-600" : progressPercent >= 60 ? "bg-blue-600" : "bg-yellow-500"
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        {progressPercent >= 100 && (
          <p className="text-xs text-green-600 font-medium mt-2">🎉 Objectif atteint !</p>
        )}
      </div>

      {/* KPI rapides */}
      <div className="grid grid-cols-4 gap-3">
        <MiniKpi label="Validées" value={validated} color="text-green-600" />
        <MiniKpi label="En attente" value={pending} color="text-yellow-600" />
        <MiniKpi label="Rejetées" value={rejected} color="text-red-600" />
        <MiniKpi label="Total" value={total} color="text-slate-900" />
      </div>

      {/* Liste adhésions du jour */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">Adhésions du jour ({total})</h2>
        </div>
        {todayAdhesions.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-slate-400">Aucune adhésion aujourd&apos;hui</p>
            <Link href="/dashboard/adhesions/new" className="inline-block mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium">
              Créer la première →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {todayAdhesions.map((a) => (
              <Link key={a.id} href={`/dashboard/adhesions/${a.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-slate-900">{a.donorFirstName} {a.donorLastName}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{a.campaign.client} · {a.monthlyAmount}€/mois</p>
                </div>
                <StatusPill status={a.status} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function MiniKpi({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 text-center">
      <p className={`text-xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
    </div>
  )
}

function StatusPill({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    VALIDATED: { bg: "bg-green-50", text: "text-green-800", label: "Validée" },
    PENDING: { bg: "bg-amber-50", text: "text-amber-800", label: "En attente" },
    REJECTED: { bg: "bg-red-50", text: "text-red-800", label: "Rejetée" },
    CANCELLED: { bg: "bg-slate-50", text: "text-slate-500", label: "Annulée" },
  }
  const { bg, text, label } = config[status] ?? config.PENDING
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  )
}
