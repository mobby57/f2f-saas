import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"
import { findBestPartners, proposeAllocation } from "@/lib/matching.service"
import Link from "next/link"
import { AutoAssignButton } from "./auto-assign-button"

export default async function ContractDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const ctx = await getTenantContext()
  if (!ctx || ctx.user.role !== "ADMIN") redirect("/dashboard")

  const { id } = await params

  const contract = await prisma.contract.findUnique({
    where: { id },
    include: {
      assignments: {
        include: { organization: { select: { id: true, name: true, email: true } } },
      },
    },
  })

  if (!contract) redirect("/dashboard/orchestrator/contracts")

  // Calculer les stats
  const totalAssigned = contract.assignments.reduce((s, a) => s + a.volumeAssigned, 0)
  const totalRealized = contract.assignments.reduce((s, a) => s + a.volumeRealized, 0)
  const volumeNeeded = contract.volumeTarget - totalAssigned
  const progress = contract.volumeTarget > 0
    ? Math.round((totalRealized / contract.volumeTarget) * 100)
    : 0

  // Parser les zones
  let zones: string[] = []
  try { zones = contract.zones ? JSON.parse(contract.zones) : [] } catch { zones = [] }

  // Matching si volume restant
  let candidates: Awaited<ReturnType<typeof findBestPartners>> = []
  let allocation: Awaited<ReturnType<typeof proposeAllocation>> = []
  if (volumeNeeded > 0) {
    candidates = await findBestPartners({
      contractId: id,
      zones,
      volumeNeeded,
    })
    allocation = proposeAllocation(candidates, volumeNeeded, 3)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-800">{contract.reference}</h1>
            <StatusBadge status={contract.status} />
          </div>
          <p className="text-slate-500 mt-1">{contract.clientName}</p>
          {contract.description && (
            <p className="text-sm text-slate-400 mt-1">{contract.description}</p>
          )}
        </div>
        <div className="flex gap-3 items-center">
          <Link
            href={`/dashboard/orchestrator/contracts/${id}/document`}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
          >
            📄 Générer le contrat
          </Link>
          <Link
            href="/dashboard/orchestrator/contracts"
            className="text-sm text-slate-500 hover:text-slate-700"
          >
            ← Retour
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
        <Kpi label="Volume cible" value={`${contract.volumeTarget}`} />
        <Kpi label="Attribué" value={`${totalAssigned}`} subtitle={`${contract.volumeTarget > 0 ? Math.round((totalAssigned / contract.volumeTarget) * 100) : 0}%`} />
        <Kpi label="Réalisé" value={`${totalRealized}`} subtitle={`${progress}%`} />
        <Kpi label="Restant" value={`${volumeNeeded}`} color={volumeNeeded > 0 ? "amber" : "emerald"} />
        <Kpi label="Partenaires" value={`${contract.assignments.length}`} />
        <Kpi label="Marge totale" value={`${(totalRealized * contract.msMargin).toLocaleString("fr-FR")} €`} />
      </div>

      {/* Infos contrat */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h2 className="font-semibold text-slate-700 mb-3">Détails du contrat</h2>
          <div className="space-y-2 text-sm">
            <Row label="Client" value={contract.clientName} />
            {contract.clientContact && <Row label="Contact" value={contract.clientContact} />}
            {contract.clientEmail && <Row label="Email" value={contract.clientEmail} />}
            <Row label="Zones" value={zones.length > 0 ? zones.join(", ") : "Non spécifiées"} />
            <Row label="Prix/adhésion" value={`${contract.pricePerAdhesion} €`} />
            <Row label="Rétrocession" value={`${contract.retrocession} €`} />
            <Row label="Marge MS" value={`${contract.msMargin} €`} />
            <Row label="Début" value={new Date(contract.startDate).toLocaleDateString("fr-FR")} />
            {contract.endDate && <Row label="Fin" value={new Date(contract.endDate).toLocaleDateString("fr-FR")} />}
          </div>
        </section>

        {/* Attributions existantes */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h2 className="font-semibold text-slate-700 mb-3">Attributions</h2>
          {contract.assignments.length === 0 ? (
            <p className="text-sm text-slate-400">Aucune attribution — utilisez le matching ci-dessous</p>
          ) : (
            <div className="space-y-3">
              {contract.assignments.map((a) => {
                const pct = a.volumeAssigned > 0 ? Math.round((a.volumeRealized / a.volumeAssigned) * 100) : 0
                return (
                  <div key={a.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-slate-700">{a.organization.name}</p>
                      <p className="text-xs text-slate-400">
                        {a.volumeRealized}/{a.volumeAssigned} adhésions • Score : {a.qualityScore ?? "—"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-slate-100 rounded-full">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{ width: `${Math.min(pct, 100)}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-500">{pct}%</span>
                      <AssignmentBadge status={a.status} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>

      {/* Matching intelligent */}
      {volumeNeeded > 0 && (
        <section className="bg-white rounded-xl border border-blue-200 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">🎯</span>
            <div>
              <h2 className="font-semibold text-slate-800">Matching intelligent</h2>
              <p className="text-sm text-slate-500">
                {volumeNeeded} adhésions à attribuer — {candidates.length} partenaires éligibles
              </p>
            </div>
          </div>

          {/* Proposition d'allocation */}
          {allocation.length > 0 && (
            <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
              <p className="text-sm font-semibold text-blue-800 mb-2">💡 Allocation recommandée</p>
              <div className="space-y-2">
                {allocation.map((a, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="text-slate-700 font-medium">{a.name}</span>
                    <span className="text-blue-700 font-semibold">{a.volumeProposed} adhésions</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-blue-600 mt-2">
                Total : {allocation.reduce((s, a) => s + a.volumeProposed, 0)} / {volumeNeeded} à attribuer
              </p>

              <div className="mt-4 pt-3 border-t border-blue-200">
                <AutoAssignButton
                  contractId={id}
                  volumeNeeded={volumeNeeded}
                  candidateCount={candidates.length}
                />
              </div>
            </div>
          )}

          {/* Liste des candidats */}
          {candidates.length === 0 ? (
            <p className="text-sm text-slate-400">Aucun partenaire éligible trouvé. Vérifiez les zones et les certifications.</p>
          ) : (
            <div className="space-y-3">
              {candidates.map((c, i) => (
                <div
                  key={c.organizationId}
                  className={`p-4 rounded-lg border ${
                    i === 0 ? "border-blue-200 bg-blue-50/50" : "border-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-slate-300">#{i + 1}</span>
                      <div>
                        <p className="font-medium text-slate-800">{c.organizationName}</p>
                        <p className="text-xs text-slate-400">
                          {c.reasons.join(" • ")}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-blue-600">{c.score}/100</p>
                      <p className="text-xs text-slate-400">
                        {c.certificationLevel && <CertBadge level={c.certificationLevel} />}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-4 mt-3 text-xs">
                    <div>
                      <p className="text-slate-400">Zones matchées</p>
                      <p className="font-medium text-slate-700">{c.zonesMatch.length > 0 ? c.zonesMatch.join(", ") : "—"}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Capacité dispo</p>
                      <p className="font-medium text-slate-700">{c.availableCapacity}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Qualité moy.</p>
                      <p className="font-medium text-slate-700">{c.qualityScore?.toFixed(0) ?? "—"}/100</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Charge actuelle</p>
                      <p className="font-medium text-slate-700">{c.currentLoad} adhésions</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

function Kpi({ label, value, subtitle, color }: { label: string; value: string; subtitle?: string; color?: string }) {
  const borderColor = color === "amber" ? "border-l-amber-400" : color === "emerald" ? "border-l-emerald-400" : "border-l-blue-400"
  return (
    <div className={`p-3 bg-white rounded-lg border border-slate-200 border-l-4 shadow-sm ${borderColor}`}>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-lg font-bold text-slate-800">{value}</p>
      {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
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

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    DRAFT: "bg-slate-100 text-slate-600",
    PROPOSED: "bg-blue-100 text-blue-700",
    SIGNED: "bg-emerald-100 text-emerald-700",
    IN_PROGRESS: "bg-indigo-100 text-indigo-700",
    COMPLETED: "bg-green-100 text-green-700",
    TERMINATED: "bg-red-100 text-red-700",
  }
  const labels: Record<string, string> = {
    DRAFT: "Brouillon",
    PROPOSED: "Proposé",
    SIGNED: "Signé",
    IN_PROGRESS: "En cours",
    COMPLETED: "Terminé",
    TERMINATED: "Résilié",
  }
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] || ""}`}>
      {labels[status] || status}
    </span>
  )
}

function AssignmentBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-700",
    ACCEPTED: "bg-blue-100 text-blue-700",
    ACTIVE: "bg-emerald-100 text-emerald-700",
    COMPLETED: "bg-green-100 text-green-700",
    PAUSED: "bg-red-100 text-red-700",
    REVOKED: "bg-red-100 text-red-700",
  }
  return (
    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${styles[status] || "bg-slate-100"}`}>
      {status}
    </span>
  )
}

function CertBadge({ level }: { level: string }) {
  const icons: Record<string, string> = { BRONZE: "🥉", SILVER: "🥈", GOLD: "🥇", PLATINUM: "💎" }
  return <span className="text-xs">{icons[level]} {level}</span>
}
