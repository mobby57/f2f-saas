import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"

/**
 * Page Contrats pour CLIENT (ONG) — vue transparente sur la progression des contrats
 */
export default async function ClientContractsPage() {
  const ctx = await getTenantContext()
  if (!ctx || ctx.user.role !== "CLIENT") redirect("/dashboard")

  // Pour l'ONG, on affiche tous les contrats actifs (pas de filter par org car c'est cross-org)
  const contracts = await prisma.contract.findMany({
    where: { status: { in: ["SIGNED", "IN_PROGRESS", "COMPLETED"] } },
    include: {
      assignments: {
        include: { organization: { select: { name: true } } },
      },
    },
    orderBy: { startDate: "desc" },
  })

  // Certifications des partenaires
  const certs = await prisma.certification.findMany({
    where: { validUntil: { gte: new Date() } },
    orderBy: { evaluatedAt: "desc" },
  })
  const certByOrg = new Map<string, string>()
  for (const c of certs) {
    if (!certByOrg.has(c.organizationId)) certByOrg.set(c.organizationId, c.level)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Vos contrats de collecte</h1>
        <p className="text-slate-500 text-sm mt-1">Suivi en temps réel de vos campagnes et partenaires affectés</p>
      </div>

      {contracts.map((contract) => {
        const totalAssigned = contract.assignments.reduce((s, a) => s + a.volumeAssigned, 0)
        const totalRealized = contract.assignments.reduce((s, a) => s + a.volumeRealized, 0)
        const pct = contract.volumeTarget > 0 ? Math.round((totalRealized / contract.volumeTarget) * 100) : 0

        return (
          <div key={contract.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">{contract.reference}</h2>
                <p className="text-sm text-slate-500">{contract.description || contract.clientName}</p>
              </div>
              <ContractStatusBadge status={contract.status} />
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-4 gap-4 mb-4">
              <Kpi label="Objectif" value={`${contract.volumeTarget}`} />
              <Kpi label="Réalisé" value={`${totalRealized}`} subtitle={`${pct}%`} />
              <Kpi label="Partenaires" value={`${contract.assignments.length}`} />
              <Kpi label="Coût unitaire" value={`${contract.pricePerAdhesion} €`} />
            </div>

            {/* Barre de progression */}
            <div className="w-full h-3 bg-slate-100 rounded-full mb-4">
              <div
                className={`h-full rounded-full transition-all ${pct >= 80 ? "bg-emerald-500" : pct >= 50 ? "bg-blue-500" : "bg-amber-500"}`}
                style={{ width: `${Math.min(pct, 100)}%` }}
              />
            </div>

            {/* Partenaires affectés */}
            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs text-slate-500 mb-2 font-medium">Partenaires affectés :</p>
              <div className="space-y-2">
                {contract.assignments.map((a) => {
                  const aPct = a.volumeAssigned > 0 ? Math.round((a.volumeRealized / a.volumeAssigned) * 100) : 0
                  const cert = certByOrg.get(a.organizationId)
                  return (
                    <div key={a.id} className="flex items-center justify-between bg-slate-50 rounded-lg p-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-700">{a.organization.name}</span>
                        {cert && <CertBadge level={cert} />}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500">{a.volumeRealized}/{a.volumeAssigned}</span>
                        <div className="w-20 h-1.5 bg-slate-200 rounded-full">
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.min(aPct, 100)}%` }} />
                        </div>
                        <span className="text-xs font-medium text-slate-600">{aPct}%</span>
                        {a.qualityScore && (
                          <span className="text-xs text-slate-400">Q:{a.qualityScore}</span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Dates */}
            <div className="flex gap-4 mt-3 text-xs text-slate-400">
              <span>Début : {new Date(contract.startDate).toLocaleDateString("fr-FR")}</span>
              {contract.endDate && <span>Fin : {new Date(contract.endDate).toLocaleDateString("fr-FR")}</span>}
            </div>
          </div>
        )
      })}

      {contracts.length === 0 && (
        <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-slate-200">
          Aucun contrat actif
        </div>
      )}
    </div>
  )
}

function Kpi({ label, value, subtitle }: { label: string; value: string; subtitle?: string }) {
  return (
    <div className="text-center">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-lg font-bold text-slate-800">{value}</p>
      {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
    </div>
  )
}

function CertBadge({ level }: { level: string }) {
  const icons: Record<string, string> = { BRONZE: "🥉", SILVER: "🥈", GOLD: "🥇", PLATINUM: "💎" }
  return <span className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">{icons[level]} {level}</span>
}

function ContractStatusBadge({ status }: { status: string }) {
  const s: Record<string, string> = { SIGNED: "bg-blue-100 text-blue-700", IN_PROGRESS: "bg-emerald-100 text-emerald-700", COMPLETED: "bg-green-100 text-green-700" }
  const l: Record<string, string> = { SIGNED: "Signé", IN_PROGRESS: "En cours", COMPLETED: "Terminé" }
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s[status] || ""}`}>{l[status] || status}</span>
}
