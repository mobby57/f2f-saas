import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import Link from "next/link"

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

  // Server actions
  async function doCheckin() {
    "use server"
    if (!todayMission) return
    await prisma.checkin.create({
      data: { missionId: todayMission.id, userId: session!.id, checkInAt: new Date() },
    })
    if (todayMission.status === "PLANNED") {
      await prisma.mission.update({ where: { id: todayMission.id }, data: { status: "IN_PROGRESS" } })
    }
    revalidatePath("/dashboard/my-day")
  }

  async function doCheckout() {
    "use server"
    if (!existingCheckin) return
    await prisma.checkin.update({
      where: { id: existingCheckin.id },
      data: { checkOutAt: new Date() },
    })
    revalidatePath("/dashboard/my-day")
  }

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
          <h1 className="text-2xl font-bold text-[#0f172a]">Ma journée</h1>
          <p className="text-sm text-[#64748b] mt-0.5">
            {today.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
          </p>
        </div>
        <Link
          href="/dashboard/adhesions/new"
          className="px-5 py-2.5 rounded-lg bg-[#2563eb] text-white text-sm font-semibold hover:bg-[#1d4ed8] transition-colors shadow-sm"
        >
          + Adhésion
        </Link>
      </div>

      {/* Check-in */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-sm p-5">
        {todayMission ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-[#0f172a]">📍 {todayMission.location}</p>
              <p className="text-xs text-[#64748b] mt-0.5">Mission du jour</p>
            </div>
            {!existingCheckin && (
              <form action={doCheckin}>
                <button type="submit" className="px-6 py-3 rounded-lg bg-[#16a34a] text-white text-sm font-bold hover:bg-[#15803d] transition-colors shadow-sm">
                  ▶ Check-in
                </button>
              </form>
            )}
            {existingCheckin && !existingCheckin.checkOutAt && (
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#16a34a] font-medium bg-[#f0fdf4] px-2 py-1 rounded-full">
                  ✓ Arrivé {new Date(existingCheckin.checkInAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                </span>
                <form action={doCheckout}>
                  <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#ea580c] text-white text-sm font-bold hover:bg-[#c2410c] transition-colors">
                    ⏹ Check-out
                  </button>
                </form>
              </div>
            )}
            {existingCheckin?.checkOutAt && (
              <span className="text-xs text-[#64748b] font-medium bg-[#f8fafc] px-3 py-1.5 rounded-full border border-[#e2e8f0]">
                ✓ {new Date(existingCheckin.checkInAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} → {new Date(existingCheckin.checkOutAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-sm text-[#94a3b8]">Pas de mission planifiée aujourd&apos;hui</p>
          </div>
        )}
      </div>

      {/* Objectif du jour */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-sm p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-[#64748b]">Objectif du jour</span>
          <span className="text-sm font-bold text-[#0f172a]">{validated} / {dailyTarget} PA</span>
        </div>
        <div className="w-full h-3 rounded-full bg-[#e2e8f0] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              progressPercent >= 100 ? "bg-[#16a34a]" : progressPercent >= 60 ? "bg-[#2563eb]" : "bg-[#eab308]"
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        {progressPercent >= 100 && (
          <p className="text-xs text-[#16a34a] font-medium mt-2">🎉 Objectif atteint !</p>
        )}
      </div>

      {/* KPI rapides */}
      <div className="grid grid-cols-4 gap-3">
        <MiniKpi label="Validées" value={validated} color="text-[#16a34a]" />
        <MiniKpi label="En attente" value={pending} color="text-[#ca8a04]" />
        <MiniKpi label="Rejetées" value={rejected} color="text-[#dc2626]" />
        <MiniKpi label="Total" value={total} color="text-[#0f172a]" />
      </div>

      {/* Liste adhésions du jour */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#e2e8f0]">
          <h2 className="text-sm font-semibold text-[#0f172a]">Adhésions du jour ({total})</h2>
        </div>
        {todayAdhesions.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-[#94a3b8]">Aucune adhésion aujourd&apos;hui</p>
            <Link href="/dashboard/adhesions/new" className="inline-block mt-3 text-sm text-[#2563eb] hover:text-[#1d4ed8] font-medium">
              Créer la première →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#f1f5f9]">
            {todayAdhesions.map((a) => (
              <Link key={a.id} href={`/dashboard/adhesions/${a.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-[#f8fafc] transition-colors">
                <div>
                  <p className="text-sm font-medium text-[#0f172a]">{a.donorFirstName} {a.donorLastName}</p>
                  <p className="text-xs text-[#64748b] mt-0.5">{a.campaign.client} · {a.monthlyAmount}€/mois</p>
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
    <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-sm p-4 text-center">
      <p className={`text-xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-[#64748b] mt-0.5">{label}</p>
    </div>
  )
}

function StatusPill({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    VALIDATED: { bg: "bg-[#f0fdf4]", text: "text-[#166534]", label: "Validée" },
    PENDING: { bg: "bg-[#fffbeb]", text: "text-[#92400e]", label: "En attente" },
    REJECTED: { bg: "bg-[#fef2f2]", text: "text-[#991b1b]", label: "Rejetée" },
    CANCELLED: { bg: "bg-[#f8fafc]", text: "text-[#64748b]", label: "Annulée" },
  }
  const { bg, text, label } = config[status] ?? config.PENDING
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  )
}
