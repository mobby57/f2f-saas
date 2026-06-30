import { prisma } from "@/lib/prisma"
import { getTenantContext, tenantWhere, tenantWhereByCampaign } from "@/lib/tenant"
import { redirect } from "next/navigation"

export default async function DashboardPage() {
  const ctx = await getTenantContext()
  if (!ctx) redirect("/login")

  const orgWhere = tenantWhere(ctx)
  const campaignOrgWhere = tenantWhereByCampaign(ctx)

  const [totalAdhesions, validatedAdhesions, campaigns, activeCampaigns] =
    await Promise.all([
      prisma.adhesion.count({ where: campaignOrgWhere }),
      prisma.adhesion.count({ where: { ...campaignOrgWhere, status: "VALIDATED" } }),
      prisma.campaign.count({ where: orgWhere }),
      prisma.campaign.findMany({
        where: { ...orgWhere, status: "ACTIVE" },
        select: { name: true, client: true },
      }),
    ])

  // Revenue calc — scoped to tenant
  const validated = await prisma.adhesion.findMany({
    where: { ...campaignOrgWhere, status: "VALIDATED" },
    select: {
      monthlyAmount: true,
      oneMonthOk: true,
      campaign: {
        select: {
          organization: {
            select: { revenuePerAdhesion: true, agencyShare: true },
          },
        },
      },
    },
  })

  const totalRevenue = validated.reduce(
    (sum, a) => sum + (a.campaign.organization?.revenuePerAdhesion ?? 260),
    0
  )
  const totalMargin = validated.reduce(
    (sum, a) => sum + (a.campaign.organization?.agencyShare ?? 30),
    0
  )

  const withOneMonth = validated.filter((a) => a.oneMonthOk !== null)
  const attrition1M =
    withOneMonth.length > 0
      ? (withOneMonth.filter((a) => a.oneMonthOk === false).length /
          withOneMonth.length) *
        100
      : 0

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800">Dashboard</h1>
        <p className="text-slate-500 mt-1">
          {ctx.isAdmin ? "Vue globale" : `Organisation : ${ctx.user.name}`}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card title="CA Total" value={`${totalRevenue.toLocaleString("fr-FR")} €`} color="blue" />
        <Card title="Adhésions validées" value={`${validatedAdhesions}`} color="green" />
        <Card title="Attrition 1M" value={`${attrition1M.toFixed(0)}%`} color="amber" />
        <Card title="Marge agence" value={`${totalMargin.toLocaleString("fr-FR")} €`} color="indigo" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Panel title="Campagnes actives">
          {activeCampaigns.length > 0 ? (
            <ul className="space-y-2">
              {activeCampaigns.map((c) => (
                <li key={c.name} className="flex justify-between items-center">
                  <span className="font-medium text-slate-700">{c.name}</span>
                  <span className="text-slate-400 text-sm">{c.client}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-400">Aucune campagne active</p>
          )}
        </Panel>
        <Panel title="Résumé">
          <div className="space-y-2 text-sm">
            <Row label="Total campagnes" value={`${campaigns}`} />
            <Row label="Total adhésions" value={`${totalAdhesions}`} />
            <Row
              label="Taux de validation"
              value={`${totalAdhesions > 0 ? ((validatedAdhesions / totalAdhesions) * 100).toFixed(0) : 0}%`}
            />
          </div>
        </Panel>
      </div>
    </div>
  )
}

function Card({ title, value, color }: { title: string; value: string; color: string }) {
  const colors: Record<string, string> = {
    blue: "border-l-blue-500 bg-blue-50/50",
    green: "border-l-emerald-500 bg-emerald-50/50",
    amber: "border-l-amber-500 bg-amber-50/50",
    indigo: "border-l-indigo-500 bg-indigo-50/50",
  }
  return (
    <div className={`p-5 rounded-xl bg-white border border-slate-200 border-l-4 shadow-sm ${colors[color] || ""}`}>
      <p className="text-sm text-slate-500">{title}</p>
      <p className="text-2xl font-bold mt-1 text-slate-800">{value}</p>
    </div>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-sm">
      <p className="text-sm font-medium text-slate-500 mb-3">{title}</p>
      <div>{children}</div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-700">{value}</span>
    </div>
  )
}
