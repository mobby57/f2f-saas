import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"
import { generateProjectTransparency } from "@/lib/transparency.service"

/**
 * Page Transparence projet — vue PARTAGÉE entre ONG, PME et MS Conseil
 * 
 * Chaque acteur du projet voit les MÊMES KPIs.
 * La granularité varie selon le rôle mais les données de base sont identiques.
 * C'est le socle de confiance du modèle.
 */
export default async function ProjectTransparencyPage({
  searchParams,
}: {
  searchParams: Promise<{ contractId?: string }>
}) {
  const ctx = await getTenantContext()
  if (!ctx) redirect("/login")

  const params = await searchParams
  
  // Trouver le contrat à afficher
  let contractId = params.contractId

  if (!contractId) {
    // Prendre le premier contrat actif accessible
    const contract = await prisma.contract.findFirst({
      where: { status: { in: ["SIGNED", "IN_PROGRESS"] } },
      select: { id: true },
      orderBy: { startDate: "desc" },
    })
    contractId = contract?.id
  }

  if (!contractId) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-slate-400">Aucun contrat actif</p>
      </div>
    )
  }

  const perspective = ctx.user.role === "CLIENT" ? "ONG"
    : ctx.user.role === "MANAGER" ? "PARTNER"
    : "ORCHESTRATOR"

  const report = await generateProjectTransparency(contractId, perspective, ctx.user.organizationId || undefined)

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Transparence projet</h1>
        <p className="text-slate-500 text-sm mt-1">
          Données partagées entre toutes les parties — même base, même vérité
        </p>
        <p className="text-xs text-slate-400 mt-1">Période : {report.period}</p>
      </div>

      {/* Badge perspective */}
      <div className="flex items-center gap-2">
        <span className={`text-xs px-3 py-1 rounded-full font-medium ${
          perspective === "ONG" ? "bg-indigo-100 text-indigo-700" :
          perspective === "PARTNER" ? "bg-emerald-100 text-emerald-700" :
          "bg-blue-100 text-blue-700"
        }`}>
          Vue : {perspective === "ONG" ? "Association" : perspective === "PARTNER" ? "Partenaire" : "Orchestrateur"}
        </span>
        <span className="text-xs text-slate-400">
          Généré le {report.generatedAt.toLocaleDateString("fr-FR")} à {report.generatedAt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>

      {/* KPIs partagés — IDENTIQUES pour tout le monde */}
      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-1">Indicateurs partagés</h2>
        <p className="text-xs text-slate-400 mb-4">Visibles par l'ONG, les partenaires et MS Conseil</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KPI label="Adhésions validées" value={report.sharedKPIs.totalAdhesions} />
          <KPI label="Taux de validation" value={`${report.sharedKPIs.validationRate}%`} />
          <KPI label="Survie M1" value={report.sharedKPIs.survivalM1 !== null ? `${report.sharedKPIs.survivalM1}%` : "—"} good={report.sharedKPIs.survivalM1 !== null && report.sharedKPIs.survivalM1 >= 85} />
          <KPI label="Survie M3" value={report.sharedKPIs.survivalM3 !== null ? `${report.sharedKPIs.survivalM3}%` : "—"} good={report.sharedKPIs.survivalM3 !== null && report.sharedKPIs.survivalM3 >= 75} />
          <KPI label="Survie M6" value={report.sharedKPIs.survivalM6 !== null ? `${report.sharedKPIs.survivalM6}%` : "—"} good={report.sharedKPIs.survivalM6 !== null && report.sharedKPIs.survivalM6 >= 65} />
          <KPI label="Don moyen" value={`${report.sharedKPIs.averageDonation}€/mois`} />
          <KPI label="Coût/adhésion" value={`${report.sharedKPIs.costPerAcquisition}€`} />
        </div>
      </section>

      {/* Benchmark */}
      {report.benchmark && (
        <section className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-800 mb-4">Position vs réseau</h2>
          <div className="flex items-center gap-6">
            <div className="flex-1">
              <div className="relative h-4 bg-slate-100 rounded-full overflow-hidden">
                {/* Médiane marker */}
                <div className="absolute top-0 bottom-0 w-0.5 bg-slate-400" style={{ left: "50%" }} />
                {/* Top quartile marker */}
                <div className="absolute top-0 bottom-0 w-0.5 bg-green-400" style={{ left: "75%" }} />
                {/* Position */}
                <div
                  className={`absolute top-0 bottom-0 w-3 h-3 rounded-full my-auto ${
                    report.benchmark.position === "top10" ? "bg-green-600" :
                    report.benchmark.position === "top25" ? "bg-blue-600" :
                    report.benchmark.position === "median" ? "bg-amber-500" :
                    "bg-red-500"
                  }`}
                  style={{
                    left: report.benchmark.position === "top10" ? "90%" :
                      report.benchmark.position === "top25" ? "75%" :
                      report.benchmark.position === "median" ? "50%" : "25%",
                  }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-400 mt-1">
                <span>Bas du réseau</span>
                <span>Médiane ({report.benchmark.networkMedianM3}%)</span>
                <span>Top quartile ({report.benchmark.networkTopQuartileM3}%)</span>
              </div>
            </div>
            <div className="text-center min-w-[100px]">
              <p className={`text-lg font-bold ${
                report.benchmark.position === "top10" || report.benchmark.position === "top25" ? "text-green-700" :
                report.benchmark.position === "median" ? "text-amber-700" : "text-red-700"
              }`}>
                {report.benchmark.position === "top10" ? "Top 10%" :
                 report.benchmark.position === "top25" ? "Top 25%" :
                 report.benchmark.position === "median" ? "Médiane" : "Sous médiane"}
              </p>
              <p className="text-xs text-slate-400">Position réseau</p>
            </div>
          </div>
        </section>
      )}

      {/* Économie (ONG + Admin) */}
      {report.economics && (
        <section className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-800 mb-4">Valeur économique</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <EconCard label="Coût nominal" value={`${report.economics.costPerAdhesion}€`} subtitle="Par adhésion" />
            <EconCard label="Coût réel (ajusté qualité)" value={`${report.economics.qualityAdjustedCost}€`} subtitle="En tenant compte de l'attrition" highlight={report.economics.qualityAdjustedCost < 350} />
            <EconCard label="Valeur rétention 12m" value={`${report.economics.retentionValue12m}€`} subtitle="Si donateur maintenu 1 an" />
            <EconCard label="ROI estimé" value={`${report.economics.roiEstimate}%`} subtitle="(Valeur 12m - coût) / coût" highlight={report.economics.roiEstimate > 0} />
          </div>
        </section>
      )}

      {/* Partenaires (ONG + Admin) */}
      {report.partners && report.partners.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-800 mb-4">Partenaires affectés</h2>
          <div className="space-y-2">
            {report.partners.map((p, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <CertBadge level={p.certification} />
                  <p className="text-sm font-medium text-slate-700">{p.name}</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span>{p.volumeRealized} adhésions</span>
                  <span>Qualité : {p.qualityScore}/100</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Autonomie (PME) */}
      {report.autonomy && (
        <section className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-800 mb-4">Votre progression</h2>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-slate-800">{report.autonomy.certificationLevel}</p>
              <p className="text-xs text-slate-400">Certification</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{report.autonomy.monthsInNetwork} mois</p>
              <p className="text-xs text-slate-400">Dans le réseau</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{report.autonomy.contractsCompleted}</p>
              <p className="text-xs text-slate-400">Contrats terminés</p>
            </div>
          </div>
          {report.autonomy.readyForIndependence && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-center">
              <p className="text-sm text-green-800 font-semibold">✅ Prêt pour l'autonomie opérationnelle</p>
            </div>
          )}
        </section>
      )}

      {/* Footer confiance */}
      <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 text-center">
        <p className="text-sm text-slate-600 font-medium">🤝 Données partagées = Confiance partagée</p>
        <p className="text-xs text-slate-400 mt-1">
          Ce rapport est identique pour toutes les parties du projet.
          Les KPIs ne sont pas filtrés ni embellis — c'est la base de la transparence.
        </p>
      </div>
    </div>
  )
}

function KPI({ label, value, good }: { label: string; value: string | number; good?: boolean }) {
  return (
    <div className="bg-slate-50 rounded-lg p-3 text-center">
      <p className="text-lg font-bold text-slate-800">{value}</p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
      {good !== undefined && (
        <span className={`text-[10px] ${good ? "text-green-600" : "text-amber-600"}`}>
          {good ? "✓ conforme" : "↓ à surveiller"}
        </span>
      )}
    </div>
  )
}

function EconCard({ label, value, subtitle, highlight }: { label: string; value: string; subtitle: string; highlight?: boolean }) {
  return (
    <div className={`rounded-lg p-3 text-center ${highlight ? "bg-green-50 border border-green-200" : "bg-slate-50"}`}>
      <p className={`text-lg font-bold ${highlight ? "text-green-700" : "text-slate-800"}`}>{value}</p>
      <p className="text-xs text-slate-600 font-medium">{label}</p>
      <p className="text-[10px] text-slate-400">{subtitle}</p>
    </div>
  )
}

function CertBadge({ level }: { level: string }) {
  const icons: Record<string, string> = { BRONZE: "🥉", SILVER: "🥈", GOLD: "🥇", PLATINUM: "💎" }
  return <span className="text-sm">{icons[level] || "🏅"} {level}</span>
}
