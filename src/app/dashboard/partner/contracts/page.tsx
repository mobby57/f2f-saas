import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"
import Link from "next/link"

/**
 * Page "Mes contrats" pour les MANAGER — voir et gérer les attributions
 */
export default async function PartnerContractsPage() {
  const ctx = await getTenantContext()
  if (!ctx || ctx.user.role !== "MANAGER") redirect("/dashboard")

  const orgId = ctx.user.organizationId
  if (!orgId) redirect("/dashboard")

  const assignments = await prisma.contractAssignment.findMany({
    where: { organizationId: orgId },
    include: {
      contract: {
        select: { id: true, reference: true, clientName: true, startDate: true, endDate: true, pricePerAdhesion: true, retrocession: true, status: true },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  const active = assignments.filter((a) => a.status === "ACTIVE" || a.status === "ACCEPTED")
  const completed = assignments.filter((a) => a.status === "COMPLETED")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Mes contrats</h1>
        <p className="text-slate-500 text-sm mt-1">Attributions de campagnes ONG qui vous sont confiées</p>
      </div>

      {/* Actifs */}
      <section>
        <h2 className="font-semibold text-slate-700 mb-3">En cours ({active.length})</h2>
        {active.length === 0 ? (
          <p className="text-sm text-slate-400 bg-white rounded-xl border border-slate-200 p-6 text-center">
            Aucun contrat actif. De nouvelles attributions apparaîtront ici automatiquement.
          </p>
        ) : (
          <div className="space-y-3">
            {active.map((a) => {
              const pct = a.volumeAssigned > 0 ? Math.round((a.volumeRealized / a.volumeAssigned) * 100) : 0
              const retro = a.volumeRealized * (a.contract.retrocession || 230)
              return (
                <div key={a.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-semibold text-slate-800">{a.contract.clientName}</p>
                      <p className="text-xs text-slate-400">{a.contract.reference} • {a.contract.startDate ? new Date(a.contract.startDate).toLocaleDateString("fr-FR") : ""} → {a.contract.endDate ? new Date(a.contract.endDate).toLocaleDateString("fr-FR") : "en cours"}</p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                  <div className="grid grid-cols-4 gap-4 text-sm mb-3">
                    <div><p className="text-slate-400 text-xs">Objectif</p><p className="font-bold text-slate-700">{a.volumeAssigned}</p></div>
                    <div><p className="text-slate-400 text-xs">Réalisé</p><p className="font-bold text-slate-700">{a.volumeRealized}</p></div>
                    <div><p className="text-slate-400 text-xs">Progression</p><p className="font-bold text-slate-700">{pct}%</p></div>
                    <div><p className="text-slate-400 text-xs">Rétrocession</p><p className="font-bold text-emerald-600">{retro.toLocaleString("fr-FR")} €</p></div>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full">
                    <div className={`h-full rounded-full ${pct >= 80 ? "bg-emerald-500" : pct >= 50 ? "bg-blue-500" : "bg-amber-500"}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Link href="/dashboard/missions/new" className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                      + Planifier une mission
                    </Link>
                    <Link href="/dashboard/adhesions" className="text-xs px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200">
                      Voir les adhésions
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Terminés */}
      {completed.length > 0 && (
        <section>
          <h2 className="font-semibold text-slate-700 mb-3">Terminés ({completed.length})</h2>
          <div className="space-y-2">
            {completed.map((a) => (
              <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-4 flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-slate-700">{a.contract.clientName} — {a.contract.reference}</p>
                  <p className="text-xs text-slate-400">{a.volumeRealized}/{a.volumeAssigned} adhésions</p>
                </div>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Terminé</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-700",
    ACCEPTED: "bg-blue-100 text-blue-700",
    ACTIVE: "bg-emerald-100 text-emerald-700",
    PAUSED: "bg-red-100 text-red-700",
    COMPLETED: "bg-green-100 text-green-700",
  }
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${styles[status] || "bg-slate-100"}`}>{status}</span>
}
